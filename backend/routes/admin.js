const express = require("express");
const db = require("../db");
const { requireLogin, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// Every route that starts with /admin is only for logged-in admins
router.use("/admin", requireLogin, requireAdmin);

const orderStatuses = ["pending", "preparing", "ready", "delivered", "cancelled"];
const reservationStatuses = ["pending", "approved", "cancelled"];

// Check the fields of a menu item. Returns a message if something is wrong.
function checkMenuItem(body) {
  const price = Number(body.price);

  if (!body.name || body.name.trim().length < 2) {
    return "Please enter the item name";
  }

  if (!Number.isInteger(Number(body.category_id))) {
    return "Please choose a category";
  }

  if (!(price > 0) || price > 100000) {
    return "Please enter a valid price";
  }

  return null;
}

async function categoryExists(id) {
  const [rows] = await db.query("SELECT id FROM categories WHERE id = ?", [id]);
  return rows.length > 0;
}

// ---------- Menu ----------

router.get("/admin/categories", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, name FROM categories ORDER BY id");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Could not load categories" });
  }
});

// All items, also the hidden ones
router.get("/admin/menu", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT menu_items.id, menu_items.category_id, menu_items.name, menu_items.description, menu_items.price, menu_items.is_available, categories.name AS category " +
      "FROM menu_items JOIN categories ON menu_items.category_id = categories.id ORDER BY menu_items.id"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Could not load the menu" });
  }
});

router.post("/admin/menu", async (req, res) => {
  const { category_id, name, description, price, is_available } = req.body;
  const problem = checkMenuItem(req.body);

  if (problem) {
    return res.status(400).json({ message: problem });
  }

  try {
    if (!(await categoryExists(category_id))) {
      return res.status(400).json({ message: "That category does not exist" });
    }

    await db.query(
      "INSERT INTO menu_items (category_id, name, description, price, is_available) VALUES (?, ?, ?, ?, ?)",
      [category_id, name.trim(), description || null, Number(price), is_available ? 1 : 0]
    );

    res.status(201).json({ message: "Item added" });
  } catch (error) {
    res.status(500).json({ message: "Could not add the item" });
  }
});

router.put("/admin/menu/:id", async (req, res) => {
  const { category_id, name, description, price, is_available } = req.body;
  const problem = checkMenuItem(req.body);

  if (problem) {
    return res.status(400).json({ message: problem });
  }

  try {
    if (!(await categoryExists(category_id))) {
      return res.status(400).json({ message: "That category does not exist" });
    }

    await db.query(
      "UPDATE menu_items SET category_id = ?, name = ?, description = ?, price = ?, is_available = ? WHERE id = ?",
      [category_id, name.trim(), description || null, Number(price), is_available ? 1 : 0, req.params.id]
    );

    res.json({ message: "Item updated" });
  } catch (error) {
    res.status(500).json({ message: "Could not update the item" });
  }
});

router.delete("/admin/menu/:id", async (req, res) => {
  try {
    // An item that is in old orders cannot be deleted, so it is hidden instead
    const [used] = await db.query(
      "SELECT COUNT(*) AS total FROM order_items WHERE menu_item_id = ?",
      [req.params.id]
    );

    if (used[0].total > 0) {
      await db.query("UPDATE menu_items SET is_available = 0 WHERE id = ?", [req.params.id]);
      return res.json({ message: "This item is in old orders, so it was hidden instead of deleted" });
    }

    await db.query("DELETE FROM menu_items WHERE id = ?", [req.params.id]);
    res.json({ message: "Item deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete the item" });
  }
});

// ---------- Orders ----------

router.get("/admin/orders", async (req, res) => {
  try {
    const [orders] = await db.query(
      "SELECT orders.id, orders.total, orders.status, orders.address, orders.phone, orders.created_at, users.name AS customer " +
      "FROM orders JOIN users ON orders.user_id = users.id ORDER BY orders.id DESC"
    );

    // Add the items to each order
    for (let i = 0; i < orders.length; i++) {
      const [items] = await db.query(
        "SELECT menu_items.name, order_items.quantity, order_items.price " +
        "FROM order_items JOIN menu_items ON order_items.menu_item_id = menu_items.id " +
        "WHERE order_items.order_id = ?",
        [orders[i].id]
      );
      orders[i].items = items;
    }

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Could not load the orders" });
  }
});

router.put("/admin/orders/:id/status", async (req, res) => {
  const { status } = req.body;

  if (!orderStatuses.includes(status)) {
    return res.status(400).json({ message: "Unknown status" });
  }

  try {
    await db.query("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id]);
    res.json({ message: "Order status updated" });
  } catch (error) {
    res.status(500).json({ message: "Could not update the order" });
  }
});

// ---------- Reservations ----------

router.get("/admin/reservations", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT reservations.id, users.name AS customer, users.phone, " +
      "DATE_FORMAT(reservations.reservation_date, '%Y-%m-%d') AS date, " +
      "TIME_FORMAT(reservations.reservation_time, '%H:%i') AS time, reservations.guests, reservations.status " +
      "FROM reservations JOIN users ON reservations.user_id = users.id " +
      "ORDER BY reservations.reservation_date DESC, reservations.reservation_time DESC"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Could not load the reservations" });
  }
});

router.put("/admin/reservations/:id/status", async (req, res) => {
  const { status } = req.body;

  if (!reservationStatuses.includes(status)) {
    return res.status(400).json({ message: "Unknown status" });
  }

  try {
    await db.query("UPDATE reservations SET status = ? WHERE id = ?", [status, req.params.id]);
    res.json({ message: "Reservation status updated" });
  } catch (error) {
    res.status(500).json({ message: "Could not update the reservation" });
  }
});

// ---------- Users and messages ----------

router.get("/admin/users", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, email, phone, role, created_at FROM users ORDER BY id DESC"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Could not load the users" });
  }
});

router.get("/admin/messages", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, email, message, created_at FROM contact_messages ORDER BY id DESC"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Could not load the messages" });
  }
});

module.exports = router;
