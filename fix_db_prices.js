require('dotenv').config({ path: './.env' });
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function fixBuggyPrices() {
  try {
    const res = await pool.query('SELECT id, total_price FROM bookings');
    const bookings = res.rows;
    
    let updatedCount = 0;
    
    for (const booking of bookings) {
      // If the number is huge, it's likely a concatenated string
      if (booking.total_price > 10000000000) { // greater than 10 billion
        // Convert to string to parse
        const priceStr = String(booking.total_price);
        
        // Find the base price (the last characters that match a typical price). 
        // We know it's always string concatenated basePrice at the end.
        // E.g., 25000002500000. Let's assume base price is around 7 digits (million).
        // Actually, we can figure it out: basePrice = house.price.
        // But we don't have house.price here unless we JOIN.
        // Let's do a JOIN to be accurate!
        
        const detailRes = await pool.query(
          'SELECT b.id, b.total_price, h.price_per_night FROM bookings b JOIN houses h ON b.house_id = h.id WHERE b.id = $1',
          [booking.id]
        );
        
        if (detailRes.rows.length > 0) {
          const { price_per_night: housePrice } = detailRes.rows[0];
          const basePrice = Number(housePrice || 1500000);
          
          const strPrice = String(Number(booking.total_price));
          const basePriceStr = String(basePrice);
          
          if (strPrice.endsWith(basePriceStr)) {
            const multiStr = strPrice.substring(0, strPrice.length - basePriceStr.length);
            const multiPrice = Number(multiStr);
            
            const trueTotalPrice = multiPrice + basePrice;
            console.log(`Fixing booking ${booking.id}: ${booking.total_price} -> ${trueTotalPrice}`);
            
            await pool.query('UPDATE bookings SET total_price = $1 WHERE id = $2', [trueTotalPrice, booking.id]);
            updatedCount++;
          } else {
             // Fallback if price changed
             console.log(`Warning: Booking ${booking.id} has huge price ${booking.total_price} but doesn't end with current base price ${basePrice}`);
          }
        }
      }
    }
    
    console.log(`Done. Updated ${updatedCount} bookings.`);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    pool.end();
  }
}

fixBuggyPrices();
