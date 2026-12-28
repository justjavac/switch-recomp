#include "moonbit.h"
#include <stdio.h>
#include <windows.h>

MOONBIT_FFI_EXPORT double spike_perf_now_ms(void) {
  LARGE_INTEGER f, c;
  QueryPerformanceFrequency(&f);
  QueryPerformanceCounter(&c);
  return (double)c.QuadPart * 1000.0 / (double)f.QuadPart;
}

MOONBIT_FFI_EXPORT void spike_flush_out(void) {
  fflush(NULL);
}

MOONBIT_FFI_EXPORT void spike_perf_move_screen(int x, int y) {
  int sw = GetSystemMetrics(SM_CXSCREEN);
  int sh = GetSystemMetrics(SM_CYSCREEN);
  INPUT in;
  memset(&in, 0, sizeof(in));
  in.type = INPUT_MOUSE;
  in.mi.dx = (LONG)((x * 65535LL) / (sw > 1 ? sw - 1 : 1));
  in.mi.dy = (LONG)((y * 65535LL) / (sh > 1 ? sh - 1 : 1));
  in.mi.dwFlags = MOUSEEVENTF_MOVE | MOUSEEVENTF_ABSOLUTE;
  SendInput(1, &in, sizeof(INPUT));
}

MOONBIT_FFI_EXPORT void spike_perf_sleep_ms(int ms) {
  Sleep((DWORD)(ms < 0 ? 0 : ms));
}

MOONBIT_FFI_EXPORT int64_t spike_perf_client_origin(void) {
  HWND found = NULL;
  // Find the window titled SwitchRecomp... (top-level visible windows).
  for (HWND h = GetTopWindow(NULL); h; h = GetWindow(h, GW_HWNDNEXT)) {
    if (!IsWindowVisible(h)) continue;
    wchar_t title[256];
    int n = GetWindowTextW(h, title, 255);
    if (n > 10 && wcsncmp(title, L"SwitchRecomp", 12) == 0) { found = h; break; }
  }
  if (!found) return 0;
  POINT p = {0, 0};
  ClientToScreen(found, &p);
  return ((int64_t)p.x << 32) | (uint32_t)p.y;
}

static HWND find_preview_hwnd(void) {
  return FindWindowW(NULL, L"SwitchRecomp - bui @ui live preview");
}

MOONBIT_FFI_EXPORT void spike_perf_post_move(int cx, int cy) {
  HWND h = find_preview_hwnd();
  if (!h) return;
  LPARAM lp = (LPARAM)(((cy & 0xFFFF) << 16) | (cx & 0xFFFF));
  PostMessageW(h, WM_MOUSEMOVE, 0, lp);
}

MOONBIT_FFI_EXPORT void spike_perf_place_foreground(void) {
  HWND h = find_preview_hwnd();
  if (!h) return;
  RECT wa = {0, 0, 1920, 1080};
  SystemParametersInfoW(SPI_GETWORKAREA, 0, &wa, 0);
  RECT rc;
  GetWindowRect(h, &rc);
  int ww = rc.right - rc.left;
  int wh = rc.bottom - rc.top;
  int maxw = (wa.right - wa.left) - 24;
  int maxh = (wa.bottom - wa.top) - 24;
  if (ww > maxw) ww = maxw;
  if (wh > maxh) wh = maxh;
  int x = wa.left + 12;
  int y = wa.top + 12;
  SetWindowPos(h, HWND_TOPMOST, x, y, ww, wh, SWP_SHOWWINDOW);
  SetWindowPos(h, HWND_NOTOPMOST, x, y, ww, wh, SWP_SHOWWINDOW);
  SetForegroundWindow(h);
}

MOONBIT_FFI_EXPORT void spike_perf_client_dims(int *out) {
  HWND h = find_preview_hwnd();
  RECT rc = {0, 0, 0, 0};
  if (h) GetClientRect(h, &rc);
  out[0] = rc.right - rc.left;
  out[1] = rc.bottom - rc.top;
}

static POINT g_saved_cursor = {0, 0};

MOONBIT_FFI_EXPORT void spike_perf_cursor_save(void) {
  GetCursorPos(&g_saved_cursor);
}

MOONBIT_FFI_EXPORT void spike_perf_cursor_restore(void) {
  SetCursorPos(g_saved_cursor.x, g_saved_cursor.y);
}

MOONBIT_FFI_EXPORT void spike_perf_move_client_real(int cx, int cy) {
  HWND h = find_preview_hwnd();
  if (!h) return;
  POINT pt = {cx, cy};
  if (!ClientToScreen(h, &pt)) return;
  int sw = GetSystemMetrics(SM_CXSCREEN);
  int sh = GetSystemMetrics(SM_CYSCREEN);
  INPUT in;
  memset(&in, 0, sizeof(in));
  in.type = INPUT_MOUSE;
  in.mi.dx = (LONG)((pt.x * 65535LL) / (sw > 1 ? sw - 1 : 1));
  in.mi.dy = (LONG)((pt.y * 65535LL) / (sh > 1 ? sh - 1 : 1));
  in.mi.dwFlags = MOUSEEVENTF_MOVE | MOUSEEVENTF_ABSOLUTE;
  SendInput(1, &in, sizeof(INPUT));
}

MOONBIT_FFI_EXPORT void spike_perf_post_wheel(int cx, int cy, int delta) {
  HWND h = find_preview_hwnd();
  if (!h) return;
  POINT pt = {cx, cy};
  ClientToScreen(h, &pt);
  WPARAM wp = (WPARAM)((delta & 0xFFFF) << 16);
  LPARAM lp = (LPARAM)(((pt.y & 0xFFFF) << 16) | (pt.x & 0xFFFF));
  PostMessageW(h, WM_MOUSEWHEEL, wp, lp);
}
