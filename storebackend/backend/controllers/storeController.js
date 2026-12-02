
import db from "../config/db.js";

// ADD NEW STORE
export const addStore = (req, res) => {
  const { name, email, address } = req.body;

  if (!name?.trim() || !email?.trim() || !address?.trim()) {
    return res.status(400).json({
      message: "Store name, email and address are required"
    });
  }

  // No owner is assigned when Admin creates a store.
  const ownerId =
    req.body.owner_id === undefined ||
    req.body.owner_id === "" ||
    req.body.owner_id === null
      ? null
      : Number(req.body.owner_id);

  if (
    ownerId !== null &&
    (!Number.isInteger(ownerId) || ownerId <= 0)
  ) {
    return res.status(400).json({
      message: "Invalid owner ID"
    });
  }

  const sql = `
    INSERT INTO stores (name, email, address, owner_id)
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    sql,
    [name.trim(), email.trim(), address.trim(), ownerId],
    (err, result) => {
      if (err) {
        console.error("Add Store Database Error:", err);

        return res.status(500).json({
          message: "Unable to add store",
          error: err.code
        });
      }

      return res.status(201).json({
        success: true,
        message: "Store Added Successfully",
        storeId: result.insertId
      });
    }
  );
};


// GET ALL STORES
export const getStores = (req, res) => {
  const sql = `
    SELECT *
    FROM stores
    ORDER BY id DESC
  `;

  db.query(sql, (err, result) => {
    if (err) {
      console.error("Get Stores Error:", err);

      return res.status(500).json({
        message: "Unable to fetch stores"
      });
    }

    return res.status(200).json(result);
  });
};


// GET CUSTOMERS WHO RATED A STORE
export const getStoreUsers = (req, res) => {
  const storeId = Number(req.params.storeId);

  if (!Number.isInteger(storeId) || storeId <= 0) {
    return res.status(400).json({
      message: "Invalid store ID"
    });
  }

  const sql = `
    SELECT
      users.id,
      users.name,
      users.email,
      ratings.rating,
      ratings.created_at
    FROM ratings
    INNER JOIN users
      ON ratings.user_id = users.id
    WHERE ratings.store_id = ?
    ORDER BY ratings.created_at DESC
  `;

  db.query(sql, [storeId], (err, result) => {
    if (err) {
      console.error("Get Store Users Error:", err);

      return res.status(500).json({
        message: "Unable to fetch store users"
      });
    }

    return res.status(200).json(result);
  });
};
