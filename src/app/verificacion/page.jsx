"use client";
import React, { useRef, useState } from "react";
import { Upload, User, Mail, LogIn, CheckCircle, AlertCircle, Camera, X } from "lucide-react";

export default function Verificacion() {
  const [view, setView] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [imgSrc, setImgSrc] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef(null);

  // Cambiar vista y limpiar
  const cambiarVista = (vista) => {
    setView(vista);
    setMessage(null);
    setImgSrc(null);
    if (fileRef.current) fileRef.current.value = "";
    if (vista === "register") {
      setName("");
      setEmail("");
    }
  };

  // Al subir imagen
  const subirImagen = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImgSrc(reader.result);
      setMessage(null); // 🔥 Limpia mensajes al cambiar foto
    };
    reader.readAsDataURL(file);
  };

  // Convertir Base64 → FILE real
  const base64ToFile = async (base64, filename) => {
    const res = await fetch(base64);
    const data = await res.blob();
    return new File([data], filename, { type: "image/jpeg" });
  };

  // -------- LOGIN FACIAL --------
  const loginFacial = async () => {
    try {
      if (!imgSrc) {
        setMessage({ type: "error", text: "Sube una imagen primero." });
        return;
      }

      setLoading(true);

      const file = await base64ToFile(imgSrc, "login.jpg");
      const formData = new FormData();
      formData.append("file", file);

      const resp = await fetch("http://127.0.0.1:8000/login_facial/", {
        method: "POST",
        body: formData,
      });

      const data = await resp.json();
      setLoading(false);

      // ✔ Forma correcta de leer error del backend
      if (!resp.ok) throw new Error(data.error || "Error desconocido");

      setMessage({ type: "success", text: "Login exitoso 🎉" });

    } catch (error) {
      setLoading(false);
      setMessage({ type: "error", text: error.message });
    }
  };

  // -------- REGISTRO FACIAL --------
  const registrarFacial = async () => {
    try {
      if (!name || !email) {
        setMessage({ type: "error", text: "Completa los datos." });
        return;
      }

      if (!imgSrc) {
        setMessage({ type: "error", text: "Sube una imagen primero." });
        return;
      }

      setLoading(true);

      const file = await base64ToFile(imgSrc, "register.jpg");
      const formData = new FormData();

      // ✔ FastAPI requiere EXACTAMENTE estos nombres
      formData.append("Nombre", name);
      formData.append("email", email);
      formData.append("file", file);

      const resp = await fetch("http://127.0.0.1:8000/registrar_rostro/", {
        method: "POST",
        body: formData,
      });

      const data = await resp.json();
      setLoading(false);

      if (!resp.ok) throw new Error(data.error || "Error desconocido");

      setMessage({ type: "success", text: "Usuario registrado 🎉" });

    } catch (error) {
      setLoading(false);
      setMessage({ type: "error", text: error.message });
    }
  };

  // ----------------------------
  // UI / Diseño (no se tocó)
  // ----------------------------
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">

        <div className="px-8 pt-8 pb-6 bg-white">
          <h1 className="text-2xl font-bold text-center text-slate-800 mb-1">
            Sistema de Acceso
          </h1>
          <p className="text-center text-slate-500 text-sm">
            Verificación biométrica segura
          </p>
        </div>

        {/* Barra de tabs */}
        <div className="px-8">
          <div className="flex p-1 bg-slate-100 rounded-xl">
            <button
              onClick={() => cambiarVista("login")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
                view === "login"
                  ? "bg-white text-blue-600 shadow-sm ring-1 ring-black/5"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
              }`}
            >
              <LogIn size={16} />
              Login
            </button>

            <button
              onClick={() => cambiarVista("register")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
                view === "register"
                  ? "bg-white text-blue-600 shadow-sm ring-1 ring-black/5"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
              }`}
            >
              <User size={16} />
              Registro
            </button>
          </div>
        </div>

        {/* CONTENIDO */}
        <div className="p-8 space-y-6">
          {/* Subir imagen */}
          <div className="relative group">
            {!imgSrc ? (
              <label className="flex flex-col items-center justify-center w-full h-52 border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 cursor-pointer hover:bg-blue-50 hover:border-blue-400 transition-all duration-300 group-hover:shadow-md">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <div className="p-3 bg-white rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform duration-300">
                    <Camera className="w-8 h-8 text-blue-500" />
                  </div>
                  <p className="mb-1 text-sm font-medium text-slate-700">
                    <span className="font-bold text-blue-600">Haz clic</span> para subir foto
                  </p>
                  <p className="text-xs text-slate-400">JPG, PNG (Máx. 5MB)</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileRef}
                  onChange={subirImagen}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="relative w-full h-52 rounded-2xl overflow-hidden shadow-lg ring-1 ring-black/5 bg-black group">
                <img src={imgSrc} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <button
                    onClick={() => {
                      setImgSrc(null);
                      setMessage(null);
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                    className="bg-white/20 backdrop-blur-md border border-white/30 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-white/30 transition-colors flex items-center gap-2"
                  >
                    <X size={14} /> Cambiar foto
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Inputs de registro */}
          {view === "register" && (
            <div className="space-y-4">
              <div className="relative">
                <User className="absolute left-3 top-3.5 text-slate-400" size={18} />
                <input
                  type="text"
                  placeholder="Nombre Completo"
                  className="pl-10 w-full py-3 border rounded-xl bg-slate-50"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="relative">
                <Mail className="absolute left-3 top-3.5 text-slate-400" size={18} />
                <input
                  type="email"
                  placeholder="Correo Electrónico"
                  className="pl-10 w-full py-3 border rounded-xl bg-slate-50"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* BOTÓN */}
          <button
            onClick={view === "login" ? loginFacial : registrarFacial}
            disabled={loading}
            className={`w-full py-3.5 rounded-xl text-white font-bold shadow-lg transition-all ${
              loading
                ? "bg-slate-400 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600"
            }`}
          >
            {loading ? "Procesando..." : view === "login" ? "Iniciar Sesión" : "Registrar Usuario"}
          </button>

          {/* ALERTAS */}
          {message && (
            <div
              className={`p-4 rounded-xl text-sm flex items-start gap-3 ${
                message.type === "error"
                  ? "bg-red-50 text-red-600 border border-red-100"
                  : "bg-emerald-50 text-emerald-600 border border-emerald-100"
              }`}
            >
              {message.type === "error" ? (
                <AlertCircle className="w-5 h-5" />
              ) : (
                <CheckCircle className="w-5 h-5" />
              )}
              <span>{message.text}</span>
            </div>
          )}
        </div>

        <div className="h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
      </div>
    </div>
  );
}
