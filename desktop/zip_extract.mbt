///|
const ZE_MAX_SEGMENTS : Int = 64

///|
const ZE_DIR_MAX_STEPS : Int = 10000

///|
// 中央目录字节数上限：64 MiB
const ZE_DIR_MAX_BYTES : UInt64 = 67108864UL

///|
const ZE_OUT_CHUNK_SIZE : Int = 65536

///|
#derive(Eq, Debug)
struct ZeLimits {
  max_entries : Int
  max_entry_bytes : Int64
  max_total_bytes : Int64
  max_archive_bytes : Int64
}

///|
fn ze_default_limits() -> ZeLimits {
  {
    max_entries: 20000,
    max_entry_bytes: 4294967296L,
    max_total_bytes: 17179869184L,
    max_archive_bytes: 8589934592L,
  }
}

///|
#derive(Eq, Debug)
struct ZePathCheck {
  ok : Bool
  is_dir : Bool
  segments : Array[String]
  error : String
}

///|
#derive(Eq, Debug)
struct ZeResult {
  ok : Bool
  files_written : Int
  bytes_written : Int64
  dest_dir : String
  error : String
}

///|
#derive(Eq, Debug)
suberror ZeExtractError {
  ZeExtractError(String)
}

///|
#derive(Eq, Debug)
struct ZePlanItem {
  index : Int32
  is_dir : Bool
  segments : Array[String]
  declared_bytes : UInt64
}

///|
fn ze_path_fail(msg : String) -> ZePathCheck {
  { ok: false, is_dir: false, segments: [], error: msg }
}

///|
fn ze_has_ctrl(s : String) -> Bool {
  for c in s.iter() {
    if c.to_int() < 32 {
      return true
    }
  }
  false
}

///|
fn ze_check_entry_name(raw : String) -> ZePathCheck {
  if ze_has_ctrl(raw) {
    return ze_path_fail("条目名包含 NUL 或控制字符")
  }
  let normalized = raw.replace_all(old="\\", new="/")
  let s = normalized.trim().to_owned()
  if s.is_empty() {
    return ze_path_fail("空条目名")
  }
  if s.has_prefix("/") {
    return ze_path_fail("拒绝以 / 开头的绝对路径")
  }
  if s.contains(":") {
    return ze_path_fail("路径包含盘符或 NTFS ADS 冒号")
  }
  // 保守策略：拒绝以 ~ 开头的首段或任何独立的 ~ 段，规避主目录展开与怪异别名歧义。
  if s.has_prefix("~") {
    return ze_path_fail("保守拒绝以 ~ 开头的路径")
  }
  let trailing_dir = s.has_suffix("/")
  let segments : Array[String] = []
  for part in s.split("/") {
    let seg = part.to_owned()
    if seg.is_empty() {
      continue
    }
    if seg == ".." {
      return ze_path_fail("路径包含 .. 穿越")
    }
    if seg == "." {
      continue
    }
    if ze_has_ctrl(seg) || seg.contains(":") {
      return ze_path_fail("路径段包含控制字符或冒号")
    }
    if seg == "~" {
      return ze_path_fail("保守拒绝独立的 ~ 路径段")
    }
    if seg.has_suffix(".") || seg.has_suffix(" ") {
      return ze_path_fail("路径段不能以点或空格结尾")
    }
    if seg.length() > 255 {
      return ze_path_fail("路径段长度超过 255（按 UTF-16 码元计）")
    }
    segments.push(seg)
  }
  if segments.is_empty() {
    return ze_path_fail("空条目名")
  }
  if segments.length() > ZE_MAX_SEGMENTS {
    return ze_path_fail("路径层级超过 64 段上限")
  }
  { ok: true, is_dir: trailing_dir, segments, error: "" }
}

///|
fn ze_fail_result(dest_dir : String, msg : String) -> ZeResult {
  { ok: false, files_written: 0, bytes_written: 0L, dest_dir, error: msg }
}

///|
fn ze_err_desc(err : Error) -> String {
  match err {
    ZeExtractError(msg) => msg
    _ => "底层 I/O 或 ZIP 异常：" + err.to_string()
  }
}

///|
fn ze_clean_dest(dest_dir : String) -> String raise {
  let norm = dest_dir.replace_all(old="\\", new="/").trim().to_owned()
  let base = norm.trim_end(chars="/").to_owned()
  if base.is_empty() {
    raise ZeExtractError("目标目录路径无效")
  }
  base
}

///|
fn ze_within_dest(out_path : String, base : String) -> Bool {
  let p = out_path.replace_all(old="\\", new="/")
  let b = base.replace_all(old="\\", new="/")
  p.has_prefix(b + "/")
}

///|
async fn ze_read_range(
  f : @fs.File,
  r : @zip.ReadRange,
  archive_size : UInt64,
) -> BytesView raise {
  let off = r.offset()
  let len = r.length()
  if len < 0 {
    raise ZeExtractError("ZIP 请求读取长度为负")
  }
  let len_u = len.to_uint64()
  if off > archive_size || len_u > archive_size - off {
    raise ZeExtractError("ZIP 读取范围越界（超出压缩包大小）")
  }
  if off > 0x7fff_ffff_ffff_ffffUL {
    raise ZeExtractError("ZIP 读取偏移超出 Int64 范围")
  }
  if len == 0 {
    return b""
  }
  f.at(off.reinterpret_as_int64()).read_exactly(len)
}

///|
async fn ze_extract_one_entry(
  f : @fs.File,
  dir : @zip.Directory,
  item : ZePlanItem,
  archive_size : UInt64,
  out_path : String,
  max_out : UInt64,
  written_files : Array[String],
) -> UInt64 raise {
  let er = dir.open_entry(
    item.index,
    limits=@zip.EntryReadLimits(max_output_bytes=max_out),
  )
  let out_f = @fs.open(
    out_path,
    mode=@fs.Mode::WriteOnly,
    create_mode=@fs.CreateMode::CreateOrTruncate,
  )
  defer out_f.close()
  // open 成功后立即登记路径：写一半或 CRC 失败时本文件也在回滚清单内；
  // 抛出异常时 defer 先关闭 out_f，外层 catch 再执行删除，Windows 下不会因占用而删不掉。
  written_files.push(out_path)

  let out_buf = FixedArray::make(ZE_OUT_CHUNK_SIZE, b'\x00')
  let mut input : BytesView = b""
  let mut total_out = 0UL
  let mut steps = 0UL
  let max_steps = item.declared_bytes / 65536UL + 4096UL
  let mut finished = false
  while !finished {
    if steps >= max_steps {
      raise ZeExtractError("条目解压循环步数超限，疑似异常包：" + out_path)
    }
    steps += 1UL
    let step = er.step(input, out_buf.mut_view())
    // NeedRead / NeedMoreOutput / Done 任何一次正常返回都可能产出字节，必须先写出。
    let produced = er.last_produced()
    if produced > 0 {
      let p_u = produced.to_uint64()
      if p_u > max_out || total_out > max_out - p_u {
        raise ZeExtractError("条目实际输出超出允许上限：" + out_path)
      }
      out_f.write(Bytes::from_array(out_buf[:produced]))
      total_out += p_u
    }
    match step {
      @zip.EntryStep::NeedRead(r) => {
        input = ze_read_range(f, r, archive_size)
      }
      @zip.EntryStep::NeedMoreOutput => {
        input = b""
      }
      @zip.EntryStep::Done => {
        finished = true
      }
    }
  }
  if total_out != item.declared_bytes {
    raise ZeExtractError("条目实际解压字节数与声明不符：" + out_path)
  }
  total_out
}

///|
async fn ze_extract_run(
  zip_path : String,
  dest_dir : String,
  lim : ZeLimits,
  written_files : Array[String],
) -> ZeResult raise {
  if !@fs.exists(zip_path) {
    raise ZeExtractError("zip 文件不存在：" + zip_path)
  }
  let fkind = @fs.kind(zip_path, follow_symlink=false)
  if !(fkind is @fs.FileKind::Regular) {
    raise ZeExtractError("zip 路径不是常规文件（可能是目录或特殊文件）")
  }
  let sz = @fs.file_size(zip_path)
  if sz <= 0L {
    raise ZeExtractError("zip 文件大小为 0 或无效（0 字节文件不是合法 ZIP）")
  }
  if sz > lim.max_archive_bytes {
    raise ZeExtractError("zip 文件大小超过 max_archive_bytes 上限")
  }
  let archive_size = sz.reinterpret_as_uint64()
  let f = @fs.open(zip_path, mode=@fs.Mode::ReadOnly)
  defer f.close()

  // 第一阶段：只读中央目录并做全量预检，此阶段绝不创建任何解压文件。
  let dr = @zip.DirectoryReader(
    archive_size,
    limits=@zip.DirectoryLimits(
      max_directory_bytes=ZE_DIR_MAX_BYTES,
      max_entries=lim.max_entries.to_uint64(),
    ),
  )
  let mut input : BytesView = b""
  let mut dir_opt : @zip.Directory? = None
  let mut steps = 0
  while dir_opt is None {
    if steps >= ZE_DIR_MAX_STEPS {
      raise ZeExtractError("读取 ZIP 中央目录步数超限，疑似损坏包")
    }
    steps += 1
    match dr.advance(input) {
      @zip.DirectoryStep::NeedRead(r) => {
        input = ze_read_range(f, r, archive_size)
      }
      @zip.DirectoryStep::Done(d) => {
        dir_opt = Some(d)
      }
    }
  }
  let dir = match dir_opt {
    Some(d) => d
    None => raise ZeExtractError("未能获取 ZIP 中央目录")
  }
  let entries = dir.entries()
  let count = entries.length()
  if count > lim.max_entries {
    raise ZeExtractError("ZIP 条目数量超过 max_entries 上限")
  }
  let limit_entry_u = lim.max_entry_bytes.reinterpret_as_uint64()
  let limit_total_u = lim.max_total_bytes.reinterpret_as_uint64()
  let mut total_declared = 0UL
  let plans : Array[ZePlanItem] = []
  for i in 0..<count {
    let e = entries[i]
    let check = ze_check_entry_name(e.name())
    if !check.ok {
      raise ZeExtractError(
        "预检拒绝不安全条目名「" + e.name() + "」：" + check.error,
      )
    }
    if e.is_encrypted() {
      raise ZeExtractError("不支持加密 ZIP 条目：「" + e.name() + "」")
    }
    let mode_bits = (e.external_attributes() >> 16) & 0xF000U
    if mode_bits == 0xA000U {
      raise ZeExtractError(
        "拒绝符号链接条目（creator_system=" +
        e.creator_system().to_string() +
        "）：「" + e.name() + "」",
      )
    }
    let method_id = e.method_id()
    if method_id != 0 && method_id != 8 {
      raise ZeExtractError("条目使用不支持的压缩算法 method=" + method_id.to_string())
    }
    let u = e.uncompressed_size()
    let c = e.compressed_size()
    if method_id == 0 && c != u {
      raise ZeExtractError("Store 条目压缩大小与解压大小不一致：「" + e.name() + "」")
    }
    if u > limit_entry_u {
      raise ZeExtractError("条目声明大小超过 max_entry_bytes 上限：「" + e.name() + "」")
    }
    if total_declared > limit_total_u || u > limit_total_u - total_declared {
      raise ZeExtractError(
        "条目声明解压总大小超过 max_total_bytes 上限（拦截 zip bomb）：「" +
        e.name() +
        "」",
      )
    }
    total_declared += u
    plans.push({
      index: i,
      is_dir: e.is_directory() || check.is_dir,
      segments: check.segments,
      declared_bytes: u,
    })
  }

  // 第二阶段：全部预检通过后再创建 dest_dir 并逐条解压。
  let dest_base = ze_clean_dest(dest_dir)
  @fs.mkdir(dest_base, recursive=true, allow_existing=true)
  let mut files_written = 0
  let mut total_written = 0UL
  for item in plans {
    let rel = item.segments.join("/")
    let out_path = dest_base + "/" + rel
    if !ze_within_dest(out_path, dest_base) {
      raise ZeExtractError("目标路径前缀防御检查未通过：" + out_path)
    }
    if item.is_dir {
      @fs.mkdir(out_path, recursive=true, allow_existing=true)
    } else {
      if item.segments.length() > 1 {
        let parent_rel = item.segments[:item.segments.length() - 1].join("/")
        @fs.mkdir(dest_base + "/" + parent_rel, recursive=true, allow_existing=true)
      }
      let remaining_global = limit_total_u - total_written
      let max_out = if limit_entry_u < remaining_global {
        limit_entry_u
      } else {
        remaining_global
      }
      let wrote = ze_extract_one_entry(
        f, dir, item, archive_size, out_path, max_out, written_files,
      )
      total_written += wrote
      if total_written > limit_total_u {
        raise ZeExtractError("实际累计解压字节数超过 max_total_bytes 上限")
      }
      files_written += 1
    }
  }
  {
    ok: true,
    files_written,
    bytes_written: total_written.reinterpret_as_int64(),
    dest_dir,
    error: "",
  }
}

///|
async fn ze_extract_zip(
  zip_path : String,
  dest_dir : String,
  limits? : ZeLimits,
) -> ZeResult {
  let lim = limits.unwrap_or(ze_default_limits())
  if lim.max_entries <= 0 ||
    lim.max_entry_bytes <= 0L ||
    lim.max_total_bytes <= 0L ||
    lim.max_archive_bytes <= 0L {
    return ze_fail_result(dest_dir, "limits 上限参数非法（各项上限必须为正数）")
  }
  let written_files : Array[String] = []
  try {
    ze_extract_run(zip_path, dest_dir, lim, written_files)
  } catch {
    err if @async.is_being_cancelled() => raise err
    err => {
      // 仅删除本次运行打开过的文件；dest_dir 内原有其它文件绝不动。
      for p in written_files {
        try {
          @fs.remove(p, recursive=false, allow_missing=true)
        } catch {
          _ => ()
        }
      }
      ze_fail_result(dest_dir, ze_err_desc(err))
    }
  } noraise {
    r => r
  }
}
