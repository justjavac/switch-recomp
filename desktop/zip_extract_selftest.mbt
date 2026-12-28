///|
const ZE_SELFTEST_TIMEOUT_MS : Int = 60000

///|
struct ZeTestCtx {
  mut pass : Int
  mut fail : Int
  lines : Array[String]
  root : String
}

///|
fn ze_test_check(ctx : ZeTestCtx, ok : Bool, label : String) -> Unit {
  if ok {
    ctx.pass += 1
    ctx.lines.push("PASS " + label)
  } else {
    ctx.fail += 1
    ctx.lines.push("FAIL " + label)
  }
}

///|
fn ze_test_check_d(ctx : ZeTestCtx, ok : Bool, label : String, detail : String) -> Unit {
  if ok {
    ze_test_check(ctx, true, label)
  } else {
    ze_test_check(ctx, false, label + " | " + detail)
  }
}

///|
async fn ze_test_group(
  ctx : ZeTestCtx,
  label : String,
  f : async () -> Unit,
) -> Unit {
  try {
    f()
  } catch {
    err if @async.is_being_cancelled() => raise err
    err => {
      ctx.fail += 1
      ctx.lines.push("FAIL [" + label + "] 组内未捕获异常：" + err.to_string())
    }
  }
}

///|
fn ze_test_u16(arr : Array[Byte], pos : Int) -> UInt32 {
  arr[pos].to_uint() | (arr[pos + 1].to_uint() << 8)
}

///|
fn ze_test_u32(arr : Array[Byte], pos : Int) -> UInt32 {
  arr[pos].to_uint() |
  (arr[pos + 1].to_uint() << 8) |
  (arr[pos + 2].to_uint() << 16) |
  (arr[pos + 3].to_uint() << 24)
}

///|
fn ze_test_bytes_eq_at(arr : Array[Byte], pos : Int, b : Bytes) -> Bool {
  if pos < 0 || pos + b.length() > arr.length() {
    return false
  }
  for j in 0..<b.length() {
    if arr[pos + j] != b[j] {
      return false
    }
  }
  true
}

///|
fn ze_test_find_central(arr : Array[Byte], name : String) -> Int {
  let nb = @utf8.encode(name)
  let n = nb.length()
  let limit = arr.length() - 46
  if n <= 0 || limit < 0 {
    return -1
  }
  for pos in 0..<=limit {
    if ze_test_u32(arr, pos) == 0x02014b50U &&
      ze_test_u16(arr, pos + 28) == n.reinterpret_as_uint() &&
      ze_test_bytes_eq_at(arr, pos + 46, nb) {
      return pos
    }
  }
  -1
}

///|
// 等长字节替换条目名（local header 与 central header 同步替换，payload CRC 不含文件名）。
// 偏移依据 core/archive/zip/stream_writer.mbt 与 directory.mbt：
//   local:  +0 sig(0x04034b50), +26 name_len(u16), +30 name
//   central: +0 sig(0x02014b50), +28 name_len(u16), +46 name
fn ze_test_patch_name(
  zip : Bytes,
  old_name : String,
  new_name : String,
) -> (Bytes, Int) {
  let ob = @utf8.encode(old_name)
  let nb = @utf8.encode(new_name)
  let n = ob.length()
  if n == 0 || ob.length() != nb.length() {
    return (zip, 0)
  }
  let arr = zip.to_array()
  let mut count = 0
  let climit = arr.length() - 46
  if climit >= 0 {
    for pos in 0..<=climit {
      if ze_test_u32(arr, pos) == 0x02014b50U &&
        ze_test_u16(arr, pos + 28) == n.reinterpret_as_uint() &&
        ze_test_bytes_eq_at(arr, pos + 46, ob) {
        for j in 0..<n {
          arr[pos + 46 + j] = nb[j]
        }
        count += 1
      }
    }
  }
  let llimit = arr.length() - 30
  if llimit >= 0 {
    for pos in 0..<=llimit {
      if ze_test_u32(arr, pos) == 0x04034b50U &&
        ze_test_u16(arr, pos + 26) == n.reinterpret_as_uint() &&
        ze_test_bytes_eq_at(arr, pos + 30, ob) {
        for j in 0..<n {
          arr[pos + 30 + j] = nb[j]
        }
        count += 1
      }
    }
  }
  (Bytes::from_array(arr), count)
}

///|
fn ze_test_find_sub(hay : Array[Byte], needle : Bytes) -> Int {
  let n = needle.length()
  let limit = hay.length() - n
  if n == 0 || limit < 0 {
    return -1
  }
  for i in 0..<=limit {
    if hay[i] == needle[0] && ze_test_bytes_eq_at(hay, i, needle) {
      return i
    }
  }
  -1
}

///|
fn ze_test_count_sub(hay : Array[Byte], needle : Bytes) -> Int {
  let n = needle.length()
  if n == 0 {
    return 0
  }
  let mut count = 0
  let mut i = 0
  while i + n <= hay.length() {
    if ze_test_bytes_eq_at(hay, i, needle) {
      count += 1
      i += n
    } else {
      i += 1
    }
  }
  count
}

///|
fn ze_test_corrupt_marker(zip : Bytes, marker : Bytes) -> (Bytes, Bool) {
  let arr = zip.to_array()
  if marker.length() < 16 || ze_test_count_sub(arr, marker) != 1 {
    return (zip, false)
  }
  let pos = ze_test_find_sub(arr, marker)
  if pos < 0 || pos + 16 > arr.length() {
    return (zip, false)
  }
  if arr[pos + 8] == b'Z' {
    arr[pos + 8] = b'Y'
  } else {
    arr[pos + 8] = b'Z'
  }
  (Bytes::from_array(arr), true)
}

///|
// 篡改指定条目中央目录与 local header 的 uncompressed_size 字段（u32le），测试头部撒谎时流式上限拦截。
// 依据 stream_writer.mbt / entry_reader.mbt：central uncompressed_size 在 +24、local_offset 在 +42、
// local uncompressed_size 在 +22。
fn ze_test_patch_uncomp_size(
  zip : Bytes,
  name : String,
  fake_size : Int,
) -> (Bytes, Bool) {
  if fake_size < 0 || fake_size > 0x7fff_ffff {
    return (zip, false)
  }
  let arr = zip.to_array()
  let cd = ze_test_find_central(arr, name)
  if cd < 0 {
    return (zip, false)
  }
  let lo = ze_test_u32(arr, cd + 42).reinterpret_as_int()
  if lo < 0 || lo + 30 > arr.length() || ze_test_u32(arr, lo) != 0x04034b50U {
    return (zip, false)
  }
  let b0 = (fake_size % 256).to_byte()
  let b1 = ((fake_size / 256) % 256).to_byte()
  let b2 = ((fake_size / 65536) % 256).to_byte()
  let b3 = ((fake_size / 16777216) % 256).to_byte()
  arr[cd + 24] = b0
  arr[cd + 25] = b1
  arr[cd + 26] = b2
  arr[cd + 27] = b3
  arr[lo + 22] = b0
  arr[lo + 23] = b1
  arr[lo + 24] = b2
  arr[lo + 25] = b3
  (Bytes::from_array(arr), true)
}

///|
fn ze_test_limits(max_e : Int, entry_b : Int64, total_b : Int64) -> ZeLimits {
  {
    max_entries: max_e,
    max_entry_bytes: entry_b,
    max_total_bytes: total_b,
    max_archive_bytes: 8589934592L,
  }
}

///|
fn ze_test_zip_insert(
  items : Array[(String, Bytes, @zip.Compression)],
) -> Bytes raise {
  let buf = @buffer.Buffer()
  let w = @zip.Writer(chunk => buf.write_bytesview(chunk))
  for it in items {
    w.insert(it.0, it.1, compression=it.2)
  }
  w.finish()
  buf.to_bytes()
}

///|
fn ze_test_bomb_zip() -> Bytes raise {
  let bomb_arr = FixedArray::make(2097152, b'\x41')
  let bomb = Bytes::from_array(bomb_arr)
  ze_test_zip_insert([
    ("small.txt", b"small lead content", @zip.Compression::Store),
    ("bomb.bin", bomb, @zip.Compression::Deflate),
  ])
}

///|
fn ze_st_group_names(ctx : ZeTestCtx) -> Unit {
  let c1 = ze_check_entry_name("dir/sub/file.txt")
  ze_test_check(
    ctx,
    c1.ok && !c1.is_dir && c1.segments.join("/") == "dir/sub/file.txt",
    "N01 正常嵌套 dir/sub/file.txt",
  )
  let c2 = ze_check_entry_name("中文目录/文件.zip")
  ze_test_check(
    ctx,
    c2.ok &&
      c2.segments.length() == 2 &&
      c2.segments[0] == "中文目录" &&
      c2.segments[1] == "文件.zip",
    "N02 中文目录/文件.zip",
  )
  let c3 = ze_check_entry_name("foo/")
  ze_test_check(
    ctx,
    c3.ok && c3.is_dir && c3.segments.length() == 1 && c3.segments[0] == "foo",
    "N03 目录标记 foo/ is_dir=true",
  )
  let c4 = ze_check_entry_name("dir\\sub\\f.txt")
  ze_test_check(
    ctx,
    c4.ok && !c4.is_dir && c4.segments.join("/") == "dir/sub/f.txt",
    "N04 反斜杠分隔符归一化",
  )
  let c5 = ze_check_entry_name("a//./b/c.txt")
  ze_test_check(
    ctx,
    c5.ok && c5.segments.join("/") == "a/b/c.txt",
    "N05 连续 // 与 . 段清理",
  )
  let c6 = ze_check_entry_name("  dir/a.txt  ")
  ze_test_check(
    ctx,
    c6.ok && c6.segments.join("/") == "dir/a.txt",
    "N06 外空白 trim",
  )
  let seg255 = String::make(255, 'a')
  ze_test_check(ctx, ze_check_entry_name(seg255).ok, "N07 255 长度段放行")
  ze_test_check(
    ctx,
    !ze_check_entry_name("../evil").ok,
    "N08 拒绝 ../evil",
  )
  ze_test_check(
    ctx,
    !ze_check_entry_name("a/../../evil").ok,
    "N09 拒绝 a/../../evil",
  )
  ze_test_check(ctx, !ze_check_entry_name("/abs").ok, "N10 拒绝 /abs")
  ze_test_check(ctx, !ze_check_entry_name("C:/win").ok, "N11 拒绝 C:/win")
  ze_test_check(ctx, !ze_check_entry_name("C:\\win").ok, "N12 拒绝 C:\\win")
  ze_test_check(ctx, !ze_check_entry_name("a:b").ok, "N13 拒绝 NTFS ADS a:b")
  ze_test_check(
    ctx,
    !ze_check_entry_name("a/./../b").ok,
    "N14 拒绝 a/./../b",
  )
  ze_test_check(
    ctx,
    !ze_check_entry_name("trail./x").ok,
    "N15 拒绝尾点段 trail./x",
  )
  ze_test_check(
    ctx,
    !ze_check_entry_name("trail /x").ok,
    "N16 拒绝尾空格段 trail /x",
  )
  ze_test_check(ctx, !ze_check_entry_name("").ok, "N17 拒绝空串")
  ze_test_check(ctx, !ze_check_entry_name("   ").ok, "N18 拒绝全空白")
  ze_test_check(ctx, !ze_check_entry_name(".").ok, "N19 拒绝纯 .")
  ze_test_check(ctx, !ze_check_entry_name("./").ok, "N20 拒绝 ./")
  ze_test_check(
    ctx,
    !ze_check_entry_name("a\u{0}b").ok,
    "N21 拒绝 NUL 控制字符",
  )
  ze_test_check(ctx, !ze_check_entry_name("a\tb").ok, "N22 拒绝 TAB 控制字符")
  ze_test_check(ctx, !ze_check_entry_name("~/x").ok, "N23 拒绝 ~/x")
  ze_test_check(ctx, !ze_check_entry_name("a/~/b").ok, "N24 拒绝 a/~/b")
  ze_test_check(ctx, !ze_check_entry_name("\\abs").ok, "N25 拒绝反斜杠绝对路径 \\abs")
  ze_test_check(
    ctx,
    !ze_check_entry_name(seg255 + "a").ok,
    "N26 拒绝 256 长度超长段",
  )
  let mut deep64 = ""
  for k in 0..<64 {
    if k > 0 {
      deep64 = deep64 + "/"
    }
    deep64 = deep64 + "d"
  }
  ze_test_check(ctx, ze_check_entry_name(deep64).ok, "N27 64 层目录边界放行")
  ze_test_check(
    ctx,
    !ze_check_entry_name(deep64 + "/d").ok,
    "N28 65 层目录深度拒绝",
  )
}

///|
async fn ze_st_group_extract_ok(ctx : ZeTestCtx) -> Unit {
  let bytes_a = @utf8.encode("hello switchrecomp 你好\n")
  let arr_b = FixedArray::make(200000, b'\x00')
  for i in 0..<200000 {
    arr_b[i] = if i % 7 == 0 {
      b'\x00'
    } else {
      ((i * 37 + i / 251) % 256).to_byte()
    }
  }
  let bytes_b = Bytes::from_array(arr_b)
  let arr_deep = FixedArray::make(70001, b'\x00')
  for i in 0..<70001 {
    arr_deep[i] = (i % 251).to_byte()
  }
  let bytes_deep = Bytes::from_array(arr_deep)

  let buf = @buffer.Buffer()
  let w = @zip.Writer(chunk => buf.write_bytesview(chunk))
  w.insert("emptydir/", b"", compression=@zip.Compression::Store)
  w.insert("nested/", b"", compression=@zip.Compression::Store)
  w.insert("a.txt", bytes_a, compression=@zip.Compression::Store)
  w.insert("nested/b.bin", bytes_b, compression=@zip.Compression::Deflate)
  w.insert("空文件.txt", b"", compression=@zip.Compression::Deflate)
  w.begin_entry(
    "nested/sub/deep.txt",
    compression=@zip.Compression::Store,
    size=bytes_deep.length().to_uint64(),
  )
  w.write(bytes_deep[:20000])
  w.write(bytes_deep[20000:60000])
  w.write(bytes_deep[60000:])
  w.end_entry()
  w.finish()
  let zip_bytes = buf.to_bytes()

  let zip_path = ctx.root + "/ok_mix.zip"
  let out_dir = ctx.root + "/out_ok"
  @fs.write_binary(zip_path, zip_bytes)
  let res = ze_extract_zip(zip_path, out_dir)
  ze_test_check_d(ctx, res.ok, "B01 混合 Store/Deflate zip 解压 ok", res.error)
  ze_test_check(
    ctx,
    res.dest_dir == out_dir && res.error == "",
    "B02 成功结果 dest_dir 与空 error",
  )
  ze_test_check(
    ctx,
    res.files_written == 4,
    "B03 files_written 为非目录条目数 4（含 0 字节文件）",
  )
  let expected_bytes = bytes_a.length().to_int64() +
    bytes_b.length().to_int64() +
    bytes_deep.length().to_int64()
  ze_test_check(
    ctx,
    res.bytes_written == expected_bytes,
    "B04 bytes_written 等于实际写出字节总数",
  )
  let back_a = @fs.read_binary(out_dir + "/a.txt")
  ze_test_check(ctx, back_a == bytes_a, "B05 a.txt 逐字节相等")
  let back_b = @fs.read_binary(out_dir + "/nested/b.bin")
  ze_test_check(
    ctx,
    back_b.length() == 200000 && back_b == bytes_b,
    "B06 b.bin (>100KB 跨多个 64KiB 块、含 NUL) 全字节相等",
  )
  let zero_path = out_dir + "/空文件.txt"
  ze_test_check(
    ctx,
    @fs.exists(zero_path) && @fs.read_binary(zero_path) == b"",
    "B07 0 字节中文文件名条目正确创建且内容为空",
  )
  let back_deep = @fs.read_binary(out_dir + "/nested/sub/deep.txt")
  ze_test_check(
    ctx,
    back_deep.length() == 70001 && back_deep == bytes_deep,
    "B08 begin_entry 流式带 data descriptor 条目字节相等",
  )
  ze_test_check(
    ctx,
    @fs.exists(out_dir + "/emptydir") &&
      (@fs.kind(out_dir + "/emptydir") is @fs.FileKind::Directory),
    "B09 emptydir/ 目录条目创建为目录",
  )
  ze_test_check(
    ctx,
    (@fs.kind(out_dir + "/nested") is @fs.FileKind::Directory),
    "B10 nested 目录存在且为目录",
  )
}

///|
async fn ze_st_group_zipslip(ctx : ZeTestCtx) -> Unit {
  // C1: Writer 直接写入恶意名（Writer 只校验名字长度不拦截 ..）。
  let zip1 = ze_test_zip_insert([
    ("good.txt", b"GOOD", @zip.Compression::Store),
    ("../outside.txt", b"EVIL", @zip.Compression::Store),
  ])
  let p1 = ctx.root + "/slip1.zip"
  let out1 = ctx.root + "/out_slip1"
  @fs.write_binary(p1, zip1)
  let r1 = ze_extract_zip(p1, out1)
  ze_test_check(ctx, !r1.ok, "S01 Zip Slip ../outside.txt 整体拒绝")
  ze_test_check(
    ctx,
    r1.files_written == 0 && r1.bytes_written == 0L,
    "S02 Zip Slip 失败返回计数归零",
  )
  ze_test_check(
    ctx,
    !@fs.exists(out1 + "/good.txt"),
    "S03 Zip Slip 预检在写任何文件前拦截（good.txt 未落盘）",
  )
  ze_test_check(
    ctx,
    !@fs.exists(ctx.root + "/outside.txt") &&
      !@fs.exists(out1 + "/outside.txt"),
    "S04 dest_dir 外未产生 outside.txt",
  )

  // C2: 等长字节 patch（"aa/b.txt" 与 "../b.txt" 均为 8 个 ASCII 字节）。
  let orig2 = ze_test_zip_insert([
    ("good.txt", b"GOOD2", @zip.Compression::Store),
    ("aa/b.txt", b"PATCHED", @zip.Compression::Store),
  ])
  let (zip2, n_patch) = ze_test_patch_name(orig2, "aa/b.txt", "../b.txt")
  ze_test_check(
    ctx,
    n_patch == 2,
    "S05 等长 patch fixture 命中 1 个 local + 1 个 central（共 2 处）",
  )
  let p2 = ctx.root + "/slip2.zip"
  let out2 = ctx.root + "/out_slip2"
  @fs.write_binary(p2, zip2)
  let r2 = ze_extract_zip(p2, out2)
  ze_test_check(ctx, !r2.ok, "S06 patch 后 ../b.txt 拒绝")
  ze_test_check(
    ctx,
    !@fs.exists(out2 + "/good.txt") && !@fs.exists(out2 + "/aa/b.txt"),
    "S07 patch Zip Slip 无任何条目落盘",
  )
  ze_test_check(
    ctx,
    !@fs.exists(ctx.root + "/b.txt"),
    "S08 上级目录未出现 b.txt",
  )

  // C3: Windows 反斜杠形式的 .. 穿越。
  let zip3 = ze_test_zip_insert([
    ("good.txt", b"GOOD3", @zip.Compression::Store),
    ("..\\evil2.txt", b"EVIL", @zip.Compression::Store),
  ])
  let p3 = ctx.root + "/slip3.zip"
  let out3 = ctx.root + "/out_slip3"
  @fs.write_binary(p3, zip3)
  let r3 = ze_extract_zip(p3, out3)
  ze_test_check(ctx, !r3.ok, "S09 反斜杠 ..\\evil2.txt 拒绝")
  ze_test_check(
    ctx,
    !@fs.exists(ctx.root + "/evil2.txt") && !@fs.exists(out3 + "/good.txt"),
    "S10 反斜杠穿越零落盘且未逃逸",
  )
}

///|
async fn ze_st_group_abs_drive(ctx : ZeTestCtx) -> Unit {
  let zip1 = ze_test_zip_insert([
    ("good.txt", b"GOOD", @zip.Compression::Store),
    ("x:/evil.bin", b"EVIL", @zip.Compression::Store),
  ])
  let p1 = ctx.root + "/abs1.zip"
  let out1 = ctx.root + "/out_abs1"
  @fs.write_binary(p1, zip1)
  let r1 = ze_extract_zip(p1, out1)
  ze_test_check(ctx, !r1.ok, "A10 盘符条目 x:/evil.bin 拒绝")
  ze_test_check(
    ctx,
    !@fs.exists(out1 + "/good.txt"),
    "A11 盘符条目预检拦截前 good.txt 未落盘",
  )

  // "ab/c.bin" (8) -> "/b/c.bin" (8) 绝对路径等长 patch。
  let orig2 = ze_test_zip_insert([
    ("ab/c.bin", b"BIN", @zip.Compression::Store),
  ])
  let (zip2, np2) = ze_test_patch_name(orig2, "ab/c.bin", "/b/c.bin")
  ze_test_check(ctx, np2 == 2, "A12 绝对路径 patch fixture 命中 2 处")
  let p2 = ctx.root + "/abs2.zip"
  let out2 = ctx.root + "/out_abs2"
  @fs.write_binary(p2, zip2)
  let r2 = ze_extract_zip(p2, out2)
  ze_test_check(ctx, !r2.ok, "A13 patch 后 /b/c.bin 绝对路径拒绝")
  ze_test_check(
    ctx,
    !@fs.exists(out2 + "/b/c.bin") && !@fs.exists(out2 + "/ab/c.bin"),
    "A14 绝对路径条目无文件落盘",
  )

  // "cd/c.txt" (8) -> "C:/c.txt" (8) 盘符等长 patch。
  let orig3 = ze_test_zip_insert([
    ("cd/c.txt", b"TXT", @zip.Compression::Store),
  ])
  let (zip3, np3) = ze_test_patch_name(orig3, "cd/c.txt", "C:/c.txt")
  ze_test_check(ctx, np3 == 2, "A15 盘符 patch fixture 命中 2 处")
  let p3 = ctx.root + "/abs3.zip"
  let out3 = ctx.root + "/out_abs3"
  @fs.write_binary(p3, zip3)
  let r3 = ze_extract_zip(p3, out3)
  ze_test_check(ctx, !r3.ok, "A16 patch 后 C:/c.txt 盘符拒绝")
  ze_test_check(
    ctx,
    !@fs.exists(out3 + "/cd/c.txt"),
    "A17 盘符 patch 条目无落盘",
  )
}

///|
async fn ze_st_group_bomb_total(ctx : ZeTestCtx) -> Unit {
  let zip_bytes = ze_test_bomb_zip()
  let p = ctx.root + "/bomb_total.zip"
  let out = ctx.root + "/out_bomb_total"
  @fs.write_binary(p, zip_bytes)
  let lim = ze_test_limits(20000, 4294967296L, 65536L)
  let res = ze_extract_zip(p, out, limits=lim)
  ze_test_check(ctx, !res.ok, "K01 max_total_bytes 拦截 2MiB zip bomb")
  ze_test_check_d(ctx, !res.error.is_empty(), "K02 拒绝时给出非空中文错误说明", res.error)
  ze_test_check(
    ctx,
    res.files_written == 0 && res.bytes_written == 0L,
    "K03 zip bomb 失败计数为 0",
  )
  ze_test_check(
    ctx,
    !@fs.exists(out + "/small.txt") && !@fs.exists(out + "/bomb.bin"),
    "K04 zip bomb 预检拦截无任何文件落盘",
  )
}

///|
async fn ze_st_group_bomb_actual(ctx : ZeTestCtx) -> Unit {
  let zip_bytes = ze_test_bomb_zip()
  // 把 bomb.bin 声明的解压大小（local + central）伪报为 4096，使其通过预检；
  // 真实解压产出超过 max_entry_bytes=65536 时必须由流式预算立即中止并回滚已写文件。
  let (patched, ok_patch) = ze_test_patch_uncomp_size(zip_bytes, "bomb.bin", 4096)
  ze_test_check(ctx, ok_patch, "L01 虚报 uncompressed_size fixture 篡改成功")
  let p = ctx.root + "/bomb_fake.zip"
  let out = ctx.root + "/out_bomb_fake"
  @fs.write_binary(p, patched)
  let lim = ze_test_limits(20000, 65536L, 1048576L)
  let res = ze_extract_zip(p, out, limits=lim)
  ze_test_check(ctx, !res.ok, "L02 虚报头部但真实产出超限被流式拦截")
  ze_test_check(
    ctx,
    !@fs.exists(out + "/bomb.bin"),
    "L03 写了部分的 bomb.bin 已被回滚删除",
  )
  ze_test_check(
    ctx,
    !@fs.exists(out + "/small.txt"),
    "L04 已先写成功的 small.txt 也在失败回滚中被删除",
  )
  ze_test_check(
    ctx,
    res.files_written == 0 && res.bytes_written == 0L,
    "L05 流式超限回滚后结果计数归零",
  )
}

///|
async fn ze_st_group_entry_limit(ctx : ZeTestCtx) -> Unit {
  let zip_bytes = ze_test_bomb_zip()
  let p = ctx.root + "/entry_limit.zip"
  let out = ctx.root + "/out_entry_limit"
  @fs.write_binary(p, zip_bytes)
  let lim = ze_test_limits(20000, 1024L, 17179869184L)
  let res = ze_extract_zip(p, out, limits=lim)
  ze_test_check(ctx, !res.ok, "M01 单条目超过 max_entry_bytes 拒绝")
  ze_test_check(
    ctx,
    !@fs.exists(out + "/bomb.bin") && !@fs.exists(out + "/small.txt"),
    "M02 max_entry_bytes 超限无任何残留文件",
  )
  ze_test_check(ctx, res.files_written == 0, "M03 max_entry_bytes 超限 files_written=0")
}

///|
async fn ze_st_group_symlink(ctx : ZeTestCtx) -> Unit {
  let orig = ze_test_zip_insert([
    ("good.txt", b"GOOD", @zip.Compression::Store),
    ("link.txt", b"target", @zip.Compression::Store),
  ])
  let arr = orig.to_array()
  let cd = ze_test_find_central(arr, "link.txt")
  // 中央目录固定头偏移核实（directory.mbt parse_directory_record / stream_central_record）：
  //   +0..4  sig 0x02014b50, +4..6 version_made_by（高字节在 +5 为 creator_system，3=Unix）
  //   +24..28 uncompressed_size, +28..30 name_len, +36..38 internal attrs,
  //   +38..42 external_attributes (u32le)（注意不是 42！42..46 才是 local_offset）, +46 name
  // 高 16 位写 0xA1FF（Unix symlink mode 0o120777）-> 4 字节小端 00 00 FF A1。
  let mut fixture_ok = false
  if cd >= 0 && cd + 46 <= arr.length() && ze_test_u32(arr, cd) == 0x02014b50U {
    let lo = ze_test_u32(arr, cd + 42).reinterpret_as_int()
    if lo >= 0 && lo + 4 <= arr.length() && ze_test_u32(arr, lo) == 0x04034b50U {
      arr[cd + 5] = b'\x03'
      arr[cd + 38] = b'\x00'
      arr[cd + 39] = b'\x00'
      arr[cd + 40] = b'\xff'
      arr[cd + 41] = b'\xa1'
      fixture_ok = true
    }
  }
  ze_test_check(ctx, fixture_ok, "Y01 symlink patch fixture 偏移自检通过")
  let p = ctx.root + "/symlink.zip"
  let out = ctx.root + "/out_symlink"
  @fs.write_binary(p, Bytes::from_array(arr))
  let res = ze_extract_zip(p, out)
  ze_test_check_d(ctx, !res.ok, "Y02 Unix symlink 条目被拒绝", res.error)
  ze_test_check(ctx, !@fs.exists(out + "/link.txt"), "Y03 symlink 文件未落盘")
  ze_test_check(
    ctx,
    !@fs.exists(out + "/good.txt"),
    "Y04 symlink 预检在写文件前拦截（good.txt 未落盘）",
  )
  ze_test_check(
    ctx,
    res.files_written == 0 && res.bytes_written == 0L,
    "Y05 symlink 拒绝结果计数为 0",
  )
}

///|
async fn ze_st_group_crc_rollback(ctx : ZeTestCtx) -> Unit {
  let marker = @utf8.encode("ZE_UNIQUE_STORE_PAYLOAD_MARKER_0123456789abcdef_ZE_END!")
  let z1_bytes = @utf8.encode("z1 payload content 0123456789")
  let tail_arr = FixedArray::make(150000, b'\x00')
  for i in 0..<150000 {
    tail_arr[i] = (i % 251).to_byte()
  }
  let z2_prefix = marker.to_array()
  let z2_arr = FixedArray::make(z2_prefix.length() + 150000, b'\x00')
  for i in 0..<z2_prefix.length() {
    z2_arr[i] = z2_prefix[i]
  }
  for i in 0..<150000 {
    z2_arr[z2_prefix.length() + i] = tail_arr[i]
  }
  let z2_bytes = Bytes::from_array(z2_arr)
  let orig = ze_test_zip_insert([
    ("z1.bin", z1_bytes, @zip.Compression::Store),
    ("z2.bin", z2_bytes, @zip.Compression::Store),
  ])
  let orig_path = ctx.root + "/crc_ok.zip"
  let out_ok = ctx.root + "/out_crc_ok"
  @fs.write_binary(orig_path, orig)
  let r_ok = ze_extract_zip(orig_path, out_ok)
  ze_test_check(
    ctx,
    r_ok.ok && r_ok.files_written == 2 && @fs.read_binary(out_ok + "/z2.bin") == z2_bytes,
    "C20 未损坏 Store 对照 zip 正常解压且字节一致",
  )

  let (damaged, patch_ok) = ze_test_corrupt_marker(orig, marker)
  ze_test_check(ctx, patch_ok, "C21 精准定位 z2 payload 唯一 marker 并翻转字节")
  let bad_path = ctx.root + "/crc_bad.zip"
  let out_bad = ctx.root + "/out_crc_bad"
  @fs.write_binary(bad_path, damaged)
  let res = ze_extract_zip(bad_path, out_bad)
  ze_test_check(ctx, !res.ok, "C22 CRC 损坏 zip 整体返回 ok=false")
  ze_test_check(
    ctx,
    res.files_written == 0 && res.bytes_written == 0L,
    "C23 CRC 失败结果 files_written/bytes_written 归零",
  )
  ze_test_check(
    ctx,
    !@fs.exists(out_bad + "/z1.bin"),
    "C24 先写成功的 z1.bin 被回滚删除",
  )
  ze_test_check(
    ctx,
    !@fs.exists(out_bad + "/z2.bin"),
    "C25 CRC 失败的 z2.bin 自身也被回滚删除",
  )
}

///|
async fn ze_st_group_max_entries(ctx : ZeTestCtx) -> Unit {
  let zip_bytes = ze_test_zip_insert([
    ("m1.txt", b"one", @zip.Compression::Store),
    ("m2.txt", b"two", @zip.Compression::Store),
  ])
  let p = ctx.root + "/max_entries.zip"
  @fs.write_binary(p, zip_bytes)
  let out1 = ctx.root + "/out_me_reject"
  let r1 = ze_extract_zip(p, out1, limits=ze_test_limits(1, 1024L, 1024L))
  ze_test_check(ctx, !r1.ok, "E10 max_entries=1 拒绝 2 条目 zip")
  ze_test_check(
    ctx,
    !@fs.exists(out1 + "/m1.txt") && !@fs.exists(out1 + "/m2.txt"),
    "E11 max_entries 超限无任何条目落盘",
  )
  let out2 = ctx.root + "/out_me_allow"
  let r2 = ze_extract_zip(p, out2, limits=ze_test_limits(2, 1024L, 1024L))
  ze_test_check(
    ctx,
    r2.ok && r2.files_written == 2,
    "E12 max_entries=2 恰好等于条目数时放行",
  )
}

///|
async fn ze_st_group_empty_zip(ctx : ZeTestCtx) -> Unit {
  let buf = @buffer.Buffer()
  let w = @zip.Writer(chunk => buf.write_bytesview(chunk))
  w.finish()
  let empty_zip = buf.to_bytes()
  let p = ctx.root + "/empty_valid.zip"
  let out = ctx.root + "/out_empty_zip"
  @fs.write_binary(p, empty_zip)
  ze_test_check(ctx, empty_zip.length() == 22, "P01 空合法 zip 为 22 字节 EOCD")
  let res = ze_extract_zip(p, out)
  ze_test_check_d(ctx, res.ok, "P02 空合法 zip 解压返回 ok=true", res.error)
  ze_test_check(
    ctx,
    res.files_written == 0 && res.bytes_written == 0L && res.error == "",
    "P03 空 zip files_written=0 且 bytes_written=0",
  )
  ze_test_check(
    ctx,
    @fs.exists(out) && (@fs.kind(out) is @fs.FileKind::Directory),
    "P04 空 zip 目标目录已正常创建",
  )
}

///|
async fn ze_st_group_keep_existing(ctx : ZeTestCtx) -> Unit {
  let out_keep = ctx.root + "/out_keep_existing"
  @fs.mkdir(out_keep, recursive=true, allow_existing=true)
  let keep_path = out_keep + "/keep_me.txt"
  let keep_content = @utf8.encode("keep me original")
  @fs.write_binary(keep_path, keep_content)

  let marker = @utf8.encode("ZE_SECOND_CORRUPT_MARKER_abcdefghijklmnopqrstuvwxyz_9876543210")
  let m_arr = marker.to_array()
  let full = FixedArray::make(m_arr.length() + 4096, b'\x11')
  for i in 0..<m_arr.length() {
    full[i] = m_arr[i]
  }
  let bad_entry_bytes = Bytes::from_array(full)
  let orig = ze_test_zip_insert([
    ("sub/new1.txt", b"brand new file content", @zip.Compression::Store),
    ("sub2/corrupt.bin", bad_entry_bytes, @zip.Compression::Store),
  ])
  let (damaged, patch_ok) = ze_test_corrupt_marker(orig, marker)
  ze_test_check(ctx, patch_ok, "R01 keep_existing 破坏 payload fixture 成功")
  let p = ctx.root + "/keep_test.zip"
  @fs.write_binary(p, damaged)
  let res = ze_extract_zip(p, out_keep)
  ze_test_check(ctx, !res.ok, "R02 已有文件的 dest_dir 中失败仍返回 ok=false")
  ze_test_check(
    ctx,
    @fs.exists(keep_path) && @fs.read_binary(keep_path) == keep_content,
    "R03 回滚不误删原有 keep_me.txt 且内容未变",
  )
  ze_test_check(
    ctx,
    !@fs.exists(out_keep + "/sub/new1.txt"),
    "R04 本次新写成功的 sub/new1.txt 被回滚清理",
  )
  ze_test_check(
    ctx,
    !@fs.exists(out_keep + "/sub2/corrupt.bin"),
    "R05 本次写失败的 corrupt.bin 也被回滚清理",
  )
}

///|
async fn ze_st_group_encrypted(ctx : ZeTestCtx) -> Unit {
  let orig = ze_test_zip_insert([
    ("good.txt", b"GOOD", @zip.Compression::Store),
    ("secret.txt", b"SECRET", @zip.Compression::Store),
  ])
  let arr = orig.to_array()
  let cd = ze_test_find_central(arr, "secret.txt")
  // central flags u16le 在 +8（低字节在 +8），bit0 为 FLAG_ENCRYPTED。
  // Writer 默认 flags=0x0800（FLAG_UTF8），故原低字节为 0x00、高字节为 0x08。
  let mut fixture_ok = false
  if cd >= 0 &&
    cd + 10 <= arr.length() &&
    ze_test_u32(arr, cd) == 0x02014b50U &&
    arr[cd + 8] == b'\x00' &&
    arr[cd + 9] == b'\x08' {
    arr[cd + 8] = b'\x01'
    fixture_ok = true
  }
  let p = ctx.root + "/encrypted.zip"
  let out = ctx.root + "/out_encrypted"
  @fs.write_binary(p, Bytes::from_array(arr))
  let res = ze_extract_zip(p, out)
  ze_test_check(ctx, fixture_ok, "Z01 加密标志 fixture patch 成功")
  ze_test_check(
    ctx,
    fixture_ok &&
      !res.ok &&
      res.files_written == 0 &&
      res.bytes_written == 0L &&
      !@fs.exists(out + "/secret.txt") &&
      !@fs.exists(out + "/good.txt"),
    "Z02 加密 ZIP 条目拒绝且预检零落盘",
  )
}

///|
async fn ze_st_group_invalid_sources(ctx : ZeTestCtx) -> Unit {
  let out_a = ctx.root + "/out_invalid_a"
  let r1 = ze_extract_zip(ctx.root + "/does_not_exist.zip", out_a)
  ze_test_check(
    ctx,
    !r1.ok && r1.files_written == 0,
    "Q01 不存在的 zip 路径拒绝且不抛未捕获异常",
  )
  let zero_zip = ctx.root + "/zero_byte.zip"
  @fs.write_binary(zero_zip, b"")
  let r2 = ze_extract_zip(zero_zip, ctx.root + "/out_invalid_b")
  ze_test_check(ctx, !r2.ok, "Q02 0 字节文件拒绝（非合法 ZIP）")

  let fake_zip = ctx.root + "/fake.zip"
  @fs.write_binary(fake_zip, @utf8.encode(String::make(200, 'x')))
  let r3 = ze_extract_zip(fake_zip, ctx.root + "/out_invalid_c")
  ze_test_check(ctx, !r3.ok, "Q03 非 ZIP 内容文件拒绝且不抛未捕获异常")

  // 非正数 limits 兜底拒绝。
  let valid_p = ctx.root + "/max_entries.zip"
  let r4 = ze_extract_zip(
    valid_p,
    ctx.root + "/out_invalid_d",
    limits=ze_test_limits(0, 1024L, 1024L),
  )
  ze_test_check(ctx, !r4.ok, "Q04 limits.max_entries<=0 异常参数明确拒绝")
}

///|
async fn ze_selftest_inner(root : String) -> (Int, Int, Array[String]) {
  let ctx : ZeTestCtx = { pass: 0, fail: 0, lines: [], root }
  ze_st_group_names(ctx)
  ze_test_group(ctx, "extract_ok", () => ze_st_group_extract_ok(ctx))
  ze_test_group(ctx, "zipslip", () => ze_st_group_zipslip(ctx))
  ze_test_group(ctx, "abs_drive", () => ze_st_group_abs_drive(ctx))
  ze_test_group(ctx, "bomb_total", () => ze_st_group_bomb_total(ctx))
  ze_test_group(ctx, "bomb_actual", () => ze_st_group_bomb_actual(ctx))
  ze_test_group(ctx, "entry_limit", () => ze_st_group_entry_limit(ctx))
  ze_test_group(ctx, "symlink", () => ze_st_group_symlink(ctx))
  ze_test_group(ctx, "crc_rollback", () => ze_st_group_crc_rollback(ctx))
  ze_test_group(ctx, "max_entries", () => ze_st_group_max_entries(ctx))
  ze_test_group(ctx, "empty_zip", () => ze_st_group_empty_zip(ctx))
  ze_test_group(ctx, "keep_existing", () => ze_st_group_keep_existing(ctx))
  ze_test_group(ctx, "encrypted", () => ze_st_group_encrypted(ctx))
  // 确保 invalid_sources 依赖的 max_entries.zip 已写入后再测异常输入。
  let max_e_path = root + "/max_entries.zip"
  if !@fs.exists(max_e_path) {
    let zip_bytes = ze_test_zip_insert([
      ("m1.txt", b"one", @zip.Compression::Store),
      ("m2.txt", b"two", @zip.Compression::Store),
    ])
    @fs.write_binary(max_e_path, zip_bytes)
  }
  ze_test_group(ctx, "invalid_sources", () => ze_st_group_invalid_sources(ctx))
  (ctx.pass, ctx.fail, ctx.lines)
}

///|
async fn ze_test_cleanup_root(root : String) -> Unit {
  try {
    @fs.remove(root, recursive=true, allow_missing=true)
  } catch {
    _ => ()
  }
}

///|
async fn ze_selftest_with_root() -> (Int, Int, Array[String]) {
  let root = @fs.tmpdir(prefix="sr_ze_test")
  let inner = try {
    ze_selftest_inner(root)
  } catch {
    err if @async.is_being_cancelled() => {
      ze_test_cleanup_root(root)
      raise err
    }
    err => (-1, 1, ["FAIL 自测内部未捕获异常：" + err.to_string()])
  } noraise {
    r => r
  }
  ze_test_cleanup_root(root)
  inner
}

///|
async fn run_ze_extract_self_test() -> (Int, Int, Array[String]) {
  try {
    @async.with_timeout(ZE_SELFTEST_TIMEOUT_MS, () => ze_selftest_with_root())
  } catch {
    err => (0, 1, ["FAIL 自测整体超时（60s）或抛出异常：" + err.to_string()])
  }
}
