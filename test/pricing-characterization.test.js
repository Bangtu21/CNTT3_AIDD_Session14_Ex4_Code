// Test bao quanh src/pricing.js: ghi lại hành vi đang có trước khi dọn, kể cả chỗ lạ (ghi lại, chưa sửa).
// Kết quả mong đợi chép từ đầu ra thật của mã cũ.
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculatePrice, invoiceLine } = require('../src/pricing');

test('bao quanh: giặt sấy 3,5 kg và làm tròn tổng đến nghìn đồng', () => {
  const d = { service: 'wash_dry', kg: 3.5 };
  assert.equal(calculatePrice(d), 53000);
  assert.equal(invoiceLine(d), 'Giặt sấy 3,5 kg x 15.000đ = 53.000đ');
});

test('bao quanh: mức tối thiểu của giặt sấy (3 kg), giặt ủi (3 kg) và ủi (2 kg)', () => {
  const wd = { service: 'wash_dry', kg: 2 };
  assert.equal(calculatePrice(wd), 45000);
  assert.equal(invoiceLine(wd), 'Giặt sấy 3 kg x 15.000đ = 45.000đ');

  const wi = { service: 'wash_iron', kg: 2.5 };
  assert.equal(calculatePrice(wi), 75000);
  assert.equal(invoiceLine(wi), 'Giặt ủi 3 kg x 25.000đ = 75.000đ');

  const ir = { service: 'iron', kg: 1 };
  assert.equal(calculatePrice(ir), 24000);
  assert.equal(invoiceLine(ir), 'Ủi 2 kg x 12.000đ = 24.000đ');
});

test('bao quanh: cân làm tròn lên 0,5 kg', () => {
  const d = { service: 'wash_iron', kg: 3.2 };
  assert.equal(calculatePrice(d), 88000);
  assert.equal(invoiceLine(d), 'Giặt ủi 3,5 kg x 25.000đ = 88.000đ');

  const d2 = { service: 'wash_dry', kg: 3.6 };
  assert.equal(calculatePrice(d2), 60000);
  assert.equal(invoiceLine(d2), 'Giặt sấy 4 kg x 15.000đ = 60.000đ');
});

test('bao quanh: gấp trong ngày (+50% cho giặt sấy/giặt ủi/giặt khô, +30% cho ủi)', () => {
  const wd = { service: 'wash_dry', kg: 4, rush: true };
  assert.equal(calculatePrice(wd), 90000);
  assert.equal(invoiceLine(wd), 'Giặt sấy 4 kg x 15.000đ, gấp +50% = 90.000đ');

  const ir = { service: 'iron', kg: 1.5, rush: true };
  assert.equal(calculatePrice(ir), 31000);
  assert.equal(invoiceLine(ir), 'Ủi 2 kg x 12.000đ, gấp +30% = 31.000đ');

  const dc = { service: 'dry_clean', item_count: 2, rush: true };
  assert.equal(calculatePrice(dc), 180000);
  assert.equal(invoiceLine(dc), 'Giặt khô 2 món x 60.000đ, gấp +50% = 180.000đ');
});

test('bao quanh: khách thành viên giảm 10% cho đơn trên 5 kg hoặc trên 5 món', () => {
  const wd = { service: 'wash_dry', kg: 6, member: true };
  assert.equal(calculatePrice(wd), 81000);
  assert.equal(invoiceLine(wd), 'Giặt sấy 6 kg x 15.000đ, thành viên -10% = 81.000đ');

  const wi = { service: 'wash_iron', kg: 6, member: true, rush: true };
  assert.equal(calculatePrice(wi), 203000);
  assert.equal(invoiceLine(wi), 'Giặt ủi 6 kg x 25.000đ, thành viên -10%, gấp +50% = 203.000đ');

  const dc = { service: 'dry_clean', item_count: 6, member: true };
  assert.equal(calculatePrice(dc), 324000);
  assert.equal(invoiceLine(dc), 'Giặt khô 6 món x 60.000đ, thành viên -10% = 324.000đ');
});

test('bao quanh: thành viên đúng 5 kg hoặc đúng 5 món không được giảm (chỗ lạ, ghi lại, chưa sửa)', () => {
  const wd = { service: 'wash_dry', kg: 5, member: true };
  assert.equal(calculatePrice(wd), 75000);
  assert.equal(invoiceLine(wd), 'Giặt sấy 5 kg x 15.000đ = 75.000đ');

  const dc = { service: 'dry_clean', item_count: 5, member: true };
  assert.equal(calculatePrice(dc), 300000);
  assert.equal(invoiceLine(dc), 'Giặt khô 5 món x 60.000đ = 300.000đ');
});

test('bao quanh: giặt khô thiếu số món coi là 0 món và dịch vụ không rõ trả -1 (chỗ lạ, ghi lại, chưa sửa)', () => {
  const dc0 = { service: 'dry_clean' };
  assert.equal(calculatePrice(dc0), 0);
  assert.equal(invoiceLine(dc0), 'Giặt khô 0 món x 60.000đ = 0đ');

  const unk = { service: 'unknown', kg: 3 };
  assert.equal(calculatePrice(unk), -1);
  assert.equal(invoiceLine(unk), 'Dịch vụ không rõ: unknown');
});
