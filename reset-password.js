const db = require('./config/db');
const bcrypt = require('bcrypt');

async function resetPassword() {
  try {
    // Lấy user đầu tiên trong hệ thống (thường là admin)
    const res = await db.query('SELECT * FROM users ORDER BY id ASC LIMIT 1');
    if (res.rows.length === 0) {
      console.log('Không có user nào trong hệ thống!');
      return;
    }
    
    const user = res.rows[0];
    const newPassword = '123456'; // Mật khẩu mới dễ nhớ
    
    // Hash mật khẩu mới
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(newPassword, saltRounds);
    
    // Cập nhật vào DB
    await db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [password_hash, user.id]);
    
    console.log('--- KHÔI PHỤC MẬT KHẨU THÀNH CÔNG ---');
    console.log(`Email đăng nhập: ${user.email}`);
    console.log(`Mật khẩu mới: ${newPassword}`);
    console.log('-----------------------------------');
  } catch (err) {
    console.error('Lỗi:', err);
  } finally {
    process.exit();
  }
}

resetPassword();
