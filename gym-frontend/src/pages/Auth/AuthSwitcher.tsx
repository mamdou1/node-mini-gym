import React, { useState } from "react";
import ConnexionForm from "./Login";
import InscriptionForm from "./inscription";

export default function AuthSwitcher() {
  const [activePanel, setActivePanel] = useState<"connexion" | "inscription">(
    "connexion"
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 font-sans">
      <div
        className={`relative w-[900px] h-[500px] bg-white rounded-lg shadow-lg overflow-hidden transition-all duration-700 ease-in-out ${
          activePanel === "inscription" ? "right-panel-active" : ""
        }`}
      >
        {/* --- Formulaires --- */}
        <div
          className={`absolute top-0 left-0 w-1/2  transition-all duration-700 ease-in-out ${
            activePanel === "inscription"
              ? "translate-x-full opacity-0 z-10"
              : "translate-x-0 opacity-100 z-20"
          }`}
        >
          <ConnexionForm />
        </div>

        <div
          className={`absolute top-0 left-0 w-1/2 h-full transition-all duration-700 ease-in-out ${
            activePanel === "inscription"
              ? "translate-x-full opacity-100 z-20"
              : "opacity-0 z-10"
          }`}
        >
          <InscriptionForm />
        </div>

        {/* --- Overlay --- */}
        <div
          className={`absolute top-0 left-1/2 w-1/2 h-full bg-gradient-to-r from-pink-500 to-red-500
             text-white flex flex-col items-center justify-center p-8 transition-all duration-700 ease-in-out ${
               activePanel === "inscription"
                 ? "-translate-x-full"
                 : "translate-x-0"
             }`}
        >
          {activePanel === "connexion" ? (
            <>
              <h2 className="text-2xl font-bold mb-4">Bienvenue !</h2>
              <p className="text-sm mb-6 text-center">
                Créez un compte pour commencer votre aventure
              </p>
              <button
                onClick={() => setActivePanel("inscription")}
                className="bg-white text-red-600 px-6 py-2 rounded-full font-bold text-sm hover:bg-red-100
                 transition"
              >
                Inscription
              </button>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-4">
                Heureux de vous revoir !
              </h2>
              <p className="text-sm mb-6 text-center">
                Connectez-vous pour accéder à votre espace
              </p>
              <button
                onClick={() => setActivePanel("connexion")}
                className="bg-white text-red-600 px-6 py-2 rounded-full font-bold text-sm hover:bg-red-100
                 transition"
              >
                Connexion
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
