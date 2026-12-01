// Vẽ mã QR bằng View thuần (không cần thư viện native, chạy cả bản web thử). Ma trận do qrcode-generator (MIT) tính.
// Mỗi hàng là một View; các ô tối liền nhau gộp thành một khối để ít View.
import qrcode from 'qrcode-generator';
import { useMemo } from 'react';
import { View } from 'react-native';

export function QrCode({ value, size = 240, label }: { value: string; size?: number; label: string }) {
  const rows = useMemo(() => {
    const q = qrcode(0, 'M');
    q.addData(value);
    q.make();
    const n = q.getModuleCount();
    const out: { start: number; len: number }[][] = [];
    for (let r = 0; r < n; r++) {
      const runs: { start: number; len: number }[] = [];
      let c = 0;
      while (c < n) {
        if (q.isDark(r, c)) {
          const start = c;
          while (c < n && q.isDark(r, c)) c++;
          runs.push({ start, len: c - start });
        } else c++;
      }
      out.push(runs);
    }
    return { n, out };
  }, [value]);
  const quiet = 4; // vùng trắng quanh mã theo chuẩn QR
  const cell = Math.floor(size / (rows.n + quiet * 2));
  const side = cell * (rows.n + quiet * 2);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} testID="qr-code" style={{ width: side, height: side, backgroundColor: '#FFFFFF', padding: cell * quiet, alignSelf: 'center' }}>
      {rows.out.map((runs, r) => (
        <View key={r} style={{ height: cell, flexDirection: 'row' }}>
          {runs.map((run, i) => (
            <View key={i} style={{ position: 'absolute', left: run.start * cell, width: run.len * cell, height: cell, backgroundColor: '#000000' }} />
          ))}
        </View>
      ))}
    </View>
  );
}
