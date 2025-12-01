import { useState, useEffect } from "react";
import axios from "axios";
import { Sparkles, CloudSun, Flower2, Droplets, Leaf } from "lucide-react";

export default function App() {
  const [page, setPage] = useState("dashboard");

  const tabs = [
    ["dashboard", "Dashboard", <Sparkles size={18} />],
    ["fields", "Fields", <Leaf size={18} />],
    ["crops", "Crops", <Flower2 size={18} />],
    ["irrigation", "Irrigation Log", <Droplets size={18} />],
    ["weather", "Weather", <CloudSun size={18} />],
    ["allData", "All Data", <Sparkles size={18} />],
  ];

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-pink-200 to-blue-200 text-slate-800 font-[Inter]">

      {/* SIDEBAR */}
      <aside className="w-64 p-5 bg-white/60 backdrop-blur-xl border-r border-white/50 shadow-[0_0_30px_rgba(255,255,255,0.3)] rounded-tr-3xl rounded-br-3xl flex flex-col gap-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-400 to-purple-400 flex items-center justify-center text-white font-bold shadow-lg">IM</div>
          <h1 className="text-xl font-bold text-rose-600">Irrigation MIS</h1>
        </div>

        <nav className="flex flex-col gap-2">
          {tabs.map(([id, label, icon]) => (
            <button
              key={id}
              onClick={() => setPage(id)}
              className={`flex items-center gap-3 px-4 py-2 rounded-xl transition shadow-sm border ${page === id
                ? "bg-rose-400 text-white border-rose-500 shadow-md"
                : "bg-white/70 backdrop-blur border-white/70 hover:bg-white"
                }`}
            >
              {icon}
              {label}
            </button>
          ))}
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-8 overflow-y-auto">
        {page === "dashboard" && <Dashboard />}
        {page === "fields" && <Fields />}
        {page === "crops" && <Crops />}
        {page === "irrigation" && <Irrigation />}
        {page === "weather" && <Weather />}
        {page === "allData" && <AllData />}
      </main>
    </div>
  );
}

/* ======================= COMPONENTS ======================= */

function Dashboard() {
  const [totalFields, setTotalFields] = useState(0);
  const [totalCrops, setTotalCrops] = useState(0);
  const [needWater, setNeedWater] = useState(0);

  useEffect(() => {
    axios.get("http://localhost:8080/countFields")
      .then(res => setTotalFields(res.data.total));

    axios.get("http://localhost:8080/countCrops")
      .then(res => setTotalCrops(res.data.total));

    axios.get("http://localhost:8080/countNeedWater")
      .then(res => setNeedWater(res.data.total));
  }, []);

  return (
    <Section title="Dashboard ✨">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <CuteCard title="Total Fields" value={totalFields} color="from-rose-400 to-pink-400" />
        <CuteCard title="Crops" value={totalCrops} color="from-purple-400 to-indigo-400" />
        <CuteCard title="Need Water" value={needWater} color="from-blue-400 to-cyan-400" />
      </div>
    </Section>
  );
}


function CuteCard({ title, value, color }) {
  return (
    <div className={`p-5 rounded-2xl bg-gradient-to-br ${color} text-white shadow-lg`}>
      <h3 className="text-sm opacity-80">{title}</h3>
      <div className="text-3xl font-extrabold drop-shadow">{value}</div>
    </div>
  );
}

/* ======================= FIELDS ======================= */

function Fields() {
  const [farmer, setFarmer] = useState("");
  const [fieldCode, setFieldCode] = useState("");
  const [area, setArea] = useState("");
  const [soilType, setSoilType] = useState("");
  const [crop, setCrop] = useState("");

  const addField = async () => {
    try {
      await axios.post("http://localhost:8080/addField", {
        farmer_name: farmer,
        field_code: fieldCode,
        area,
        soil_type: soilType,
        crop_id: crop
      });
      alert("Field added successfully!");
    } catch (err) {
      console.error(err);
      alert("Error adding field.");
    }
  };

  return (
    <Section title="Add Field 🌿">
      <Form>
        <Input label="Farmer Name" onChange={(e) => setFarmer(e.target.value)} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Field ID" onChange={(e) => setFieldCode(e.target.value)} />
          <Input label="Area (acre)" type="number" onChange={(e) => setArea(e.target.value)} />
        </div>
        <Select label="Soil Type" options={["Loamy", "Clay", "Sandy"]} onChange={(e) => setSoilType(e.target.value)} />
        <Select label="Crop" options={["Wheat", "Rice", "Maize"]} onChange={(e) => setCrop(e.target.value)} />

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={addField}
            className="px-5 py-2 rounded-xl bg-rose-400 text-white">
            Save
          </button>
        </div>
      </Form>
    </Section>
  );
}

/* ======================= OTHER FORMS ======================= */

function Crops() {
  const [name, setName] = useState("");
  const [water, setWater] = useState("");
  const [soil, setSoil] = useState("");

  const addCrop = async () => {
    try {
      await axios.post("http://localhost:8080/addCrop", {
        crop_name: name,
        water_requirement: water,
        preferred_soil: soil
      });
      alert("Crop added!");
    } catch (err) {
      console.log(err);
      alert("Error adding crop.");
    }
  };

  return (
    <Section title="Add Crop 🌸">
      <Form>
        <Input label="Crop Name" onChange={(e) => setName(e.target.value)} />
        <Input label="Water Requirement (L/acre/day)" type="number" onChange={(e) => setWater(e.target.value)} />
        <Select label="Preferred Soil" options={["Loamy", "Clay", "Sandy"]} onChange={(e) => setSoil(e.target.value)} />

        <button type="button" onClick={addCrop}
          className="px-5 py-2 rounded-xl bg-rose-400 text-white">
          Save
        </button>
      </Form>
    </Section>
  );
}


function Irrigation() {
  const [field, setField] = useState("");
  const [date, setDate] = useState("");
  const [water, setWater] = useState("");

  const addIrrigation = async () => {
    try {
      await axios.post("http://localhost:8080/addIrrigation", {
        field_id: field,
        date,
        water_supplied: water
      });
      alert("Irrigation added!");
    } catch (err) {
      console.log(err);
      alert("Error adding irrigation log.");
    }
  };

  return (
    <Section title="Irrigation Log 💧">
      <Form>
        <Input label="Field ID" placeholder="1" onChange={(e) => setField(e.target.value)} />
        <Input label="Date" type="date" onChange={(e) => setDate(e.target.value)} />
        <Input label="Water Supplied (L)" type="number" onChange={(e) => setWater(e.target.value)} />

        <button type="button" onClick={addIrrigation}
          className="px-5 py-2 rounded-xl bg-rose-400 text-white">
          Save
        </button>
      </Form>
    </Section>
  );
}


function Weather() {
  const [date, setDate] = useState("");
  const [rain, setRain] = useState("");
  const [temp, setTemp] = useState("");

  const addWeather = async () => {
    try {
      await axios.post("http://localhost:8080/addWeather", {
        date,
        rainfall_mm: rain,
        temperature: temp
      });
      alert("Weather added!");
    } catch (err) {
      console.log(err);
      alert("Error adding weather.");
    }
  };

  return (
    <Section title="Weather Data ☀️">
      <Form>
        <Input label="Date" type="date" onChange={(e) => setDate(e.target.value)} />

        <Input label="Rainfall (mm)" type="number" onChange={(e) => setRain(e.target.value)} />
        <Input label="Temperature (°C)" type="number" onChange={(e) => setTemp(e.target.value)} />

        <button type="button" onClick={addWeather}
          className="px-5 py-2 rounded-xl bg-rose-400 text-white">
          Save
        </button>
      </Form>
    </Section>
  );
}

function AllData() {
  const [fields, setFields] = useState([]);
  const [crops, setCrops] = useState([]);
  const [irrigation, setIrrigation] = useState([]);
  const [weather, setWeather] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:8080/fields").then(res => setFields(res.data));
    axios.get("http://localhost:8080/crops").then(res => setCrops(res.data));
    axios.get("http://localhost:8080/irrigation").then(res => setIrrigation(res.data));
    axios.get("http://localhost:8080/weather").then(res => setWeather(res.data));
  }, []);

  return (
    <div className="space-y-10">

      {/* FIELDS TABLE */}
      <Section title="Fields 🌿">
        <div className="overflow-x-auto">
          <table className="min-w-full border rounded-xl bg-white shadow">
            <thead className="bg-rose-200">
              <tr>
                <th className="p-2 text-left">ID</th>
                <th className="p-2 text-left">Code</th>
                <th className="p-2 text-left">Farmer</th>
                <th className="p-2 text-left">Area</th>
                <th className="p-2 text-left">Soil</th>
                <th className="p-2 text-left">Crop</th>
              </tr>
            </thead>
            <tbody>
              {fields.map(f => (
                <tr key={f.field_id} className="odd:bg-white even:bg-rose-50">
                  <td className="p-2">{f.field_id}</td>
                  <td className="p-2">{f.field_code}</td>
                  <td className="p-2">{f.farmer_name}</td>
                  <td className="p-2">{f.area}</td>
                  <td className="p-2">{f.soil_type}</td>
                  <td className="p-2">{f.crop_name || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* CROPS TABLE */}
      <Section title="Crops 🌸">
        <div className="overflow-x-auto">
          <table className="min-w-full border rounded-xl bg-white shadow">
            <thead className="bg-purple-200">
              <tr>
                <th className="p-2 text-left">ID</th>
                <th className="p-2 text-left">Name</th>
                <th className="p-2 text-left">Water Need</th>
                <th className="p-2 text-left">Preferred Soil</th>
              </tr>
            </thead>
            <tbody>
              {crops.map(c => (
                <tr key={c.crop_id} className="odd:bg-white even:bg-purple-50">
                  <td className="p-2">{c.crop_id}</td>
                  <td className="p-2">{c.crop_name}</td>
                  <td className="p-2">{c.water_requirement}</td>
                  <td className="p-2">{c.preferred_soil}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* IRRIGATION TABLE */}
      <Section title="Irrigation Logs 💧">
        <div className="overflow-x-auto">
          <table className="min-w-full border rounded-xl bg-white shadow">
            <thead className="bg-blue-200">
              <tr>
                <th className="p-2 text-left">Log ID</th>
                <th className="p-2 text-left">Field Code</th>
                <th className="p-2 text-left">Farmer</th>
                <th className="p-2 text-left">Date</th>
                <th className="p-2 text-left">Water (L)</th>
              </tr>
            </thead>
            <tbody>
              {irrigation.map(i => (
                <tr key={i.log_id} className="odd:bg-white even:bg-blue-50">
                  <td className="p-2">{i.log_id}</td>
                  <td className="p-2">{i.field_code}</td>
                  <td className="p-2">{i.farmer_name}</td>
                  <td className="p-2">{i.date}</td>
                  <td className="p-2">{i.water_supplied}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* WEATHER TABLE */}
      <Section title="Weather ☀️">
        <div className="overflow-x-auto">
          <table className="min-w-full border rounded-xl bg-white shadow">
            <thead className="bg-yellow-200">
              <tr>
                <th className="p-2 text-left">ID</th>
                <th className="p-2 text-left">Date</th>
                <th className="p-2 text-left">Rainfall</th>
                <th className="p-2 text-left">Temperature</th>
              </tr>
            </thead>
            <tbody>
              {weather.map(w => (
                <tr key={w.weather_id} className="odd:bg-white even:bg-yellow-50">
                  <td className="p-2">{w.weather_id}</td>
                  <td className="p-2">{w.date}</td>
                  <td className="p-2">{w.rainfall_mm}</td>
                  <td className="p-2">{w.temperature}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

    </div>
  );
}



/* ======================= UI HELPERS ======================= */

function Section({ title, children }) {
  return (
    <div className="bg-white/70 backdrop-blur-xl border border-white/60 p-6 rounded-3xl shadow-lg">
      <h2 className="text-2xl font-bold mb-4 text-rose-600">{title}</h2>
      {children}
    </div>
  );
}

const Form = ({ children }) => <form className="space-y-4">{children}</form>;

function Input({ label, ...props }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        {...props}
        className="w-full mt-1 px-4 py-2 rounded-xl bg-white border border-slate-300 shadow-sm focus:ring-2 focus:ring-rose-300 outline-none"
      />
    </label>
  );
}

function Select({ label, options, ...props }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <select
        {...props}
        className="w-full mt-1 px-4 py-2 rounded-xl bg-white border border-slate-300 shadow-sm focus:ring-2 focus:ring-rose-300 outline-none"
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

function Buttons() {
  return (
    <div className="flex gap-3 pt-2">
      <button className="px-5 py-2 rounded-xl bg-rose-400 text-white">Save</button>
      <button className="px-5 py-2 rounded-xl bg-white border border-slate-300">
        Clear
      </button>
    </div>
  );
}
