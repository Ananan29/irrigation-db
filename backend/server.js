const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "dbms"
});

db.connect(err => {
    if (err) {
        console.log("DB ERROR:", err);
        return;
    }
    console.log("MySQL Connected!");
});

app.post("/addField", (req, res) => {
    const { farmer_name, field_code, area, soil_type, crop_id } = req.body;

    const q = `INSERT INTO fields (farmer_name, field_code, area, soil_type, crop_id)
             VALUES (?, ?, ?, ?, ?)`;

    db.query(q, [farmer_name, field_code, area, soil_type, crop_id], (err, result) => {
        if (err) {
            console.log("SQL ERROR:", err);   // ← THIS prints the real issue
            return res.status(500).json(err);
        }
        return res.json({ message: "Field added!", id: result.insertId });
    });

});

app.listen(8080, () => console.log("Server running on port 8080"));

app.post("/addCrop", (req, res) => {
    const { crop_name, water_requirement, preferred_soil } = req.body;

    const q = `
    INSERT INTO crops (crop_name, water_requirement, preferred_soil)
    VALUES (?, ?, ?)
  `;

    db.query(q, [crop_name, water_requirement, preferred_soil], (err, result) => {
        if (err) {
            console.log("SQL ERROR:", err);
            return res.status(500).json(err);
        }
        res.json({ message: "Crop added!", id: result.insertId });
    });
});

app.post("/addIrrigation", (req, res) => {
    const { field_id, date, water_supplied } = req.body;

    const q = `
    INSERT INTO irrigation_log (field_id, date, water_supplied)
    VALUES (?, ?, ?)
  `;

    db.query(q, [field_id, date, water_supplied], (err, result) => {
        if (err) {
            console.log("SQL ERROR:", err);
            return res.status(500).json(err);
        }
        res.json({ message: "Irrigation log added!", id: result.insertId });
    });
});

app.post("/addWeather", (req, res) => {
    const { date, rainfall_mm, temperature } = req.body;

    const q = `
    INSERT INTO weather (date, rainfall_mm, temperature)
    VALUES (?, ?, ?)
  `;

    db.query(q, [date, rainfall_mm, temperature], (err, result) => {
        if (err) {
            console.log("SQL ERROR:", err);
            return res.status(500).json(err);
        }
        res.json({ message: "Weather added!", id: result.insertId });
    });
});

app.get("/crops", (req, res) => {
    db.query("SELECT * FROM crops", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.get("/fields", (req, res) => {
    const q = `
    SELECT f.field_id, f.farmer_name, f.field_code, f.area, f.soil_type,
           c.crop_name
    FROM fields f
    LEFT JOIN crops c ON f.crop_id = c.crop_id
  `;

    db.query(q, (err, results) => {
        if (err) {
            console.log("SQL ERROR:", err);
            return res.status(500).json(err);
        }
        res.json(results);
    });
});

app.get("/irrigation", (req, res) => {
    const q = `
      SELECT i.log_id, i.date, i.water_supplied, 
             f.field_code, f.farmer_name
      FROM irrigation_log i
      LEFT JOIN fields f ON i.field_id = f.field_id
  `;

    db.query(q, (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.get("/weather", (req, res) => {
    db.query("SELECT * FROM weather", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.get("/countFields", (req, res) => {
    db.query("SELECT COUNT(*) AS total FROM fields", (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows[0]);
    });
});

app.get("/countCrops", (req, res) => {
    db.query("SELECT COUNT(*) AS total FROM crops", (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows[0]);
    });
});

app.get("/countNeedWater", (req, res) => {
    const q = `
    SELECT COUNT(*) AS total
    FROM fields f
    LEFT JOIN irrigation_log i
      ON f.field_id = i.field_id
      AND i.date = CURDATE()
    WHERE i.log_id IS NULL;
  `;

    db.query(q, (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows[0]);
    });
});
