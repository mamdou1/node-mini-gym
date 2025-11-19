import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { useAuth } from "../../context/AuthContext";
import { Toast } from "primereact/toast";

export default function LoginPage() {
  const [telephone, setTelephone] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(Boolean);
  const [error, setError] = useState<string | null>(null);
  const auth = useAuth();
  const nav = useNavigate();
  const toast = useRef<Toast>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await auth.login(telephone, password);
      nav("/");
    } catch (err: any) {
      setError(err?.response?.data.message || "Erreur de connexion");
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Indentifiant ou mot de passe incorrect.",
      });
    }
  };

  return (
    <form
      onSubmit={submit}
      className="h-full flex flex-col  items-center justify-center px-8 py-8 bg-white"
    >
      <h2 className="text-2xl font-bold mb-10">Connexion</h2>
      <div className="flex gap-3 mb-4">
        <i className="pi pi-facebook text-blue-600 text-xl" />
        <i className="pi pi-google text-red-500 text-xl" />
        <i className="pi pi-twitter text-sky-500 text-xl" />
      </div>
      <span className="text-sm mb-8">
        Ou tu entrez directement vos indentifiants
      </span>
      <InputText
        value={telephone}
        onChange={(e) => setTelephone((e.target as HTMLInputElement).value)}
        placeholder="Téléphone"
        className="w-full mb-8 h-11 p-2 border"
      />
      <div className="relative w-full mb-4">
        <input
          type={show ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mot de passe"
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-200 focus:border-[4px] transition-all duration-300 pr-10"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-blue-500"
        >
          {show ? (
            <i className="pi pi-eye-slash" />
          ) : (
            <i className="pi pi-eye" />
          )}
        </button>
      </div>
      <a href="#" className="text-sm text-blue-600 mb-8">
        Mot de passe oublié ?
      </a>
      <Button
        label="Se connecter"
        type="submit"
        className="w-full bg-pink-500 text-white h-10"
      />
    </form>
  );
}
