import React, { useState, useEffect } from "react";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import {
  CreateAbonnementPayload,
  Abonnement,
  Mode_paiement,
} from "../../interfaces";
import { User } from "../../interfaces";
import { Dropdown } from "primereact/dropdown";
import { getUsers } from "../../api/users";

const optionMode_paiement: Mode_paiement[] = [
  "CASH",
  "MOOV_MONEY",
  "ORANG_MONEY",
  "SAMA_MONEY",
  "WAVE",
];

type Props = {
  visible: boolean;
  onHide: () => void;
  onSubmit: (data: CreateAbonnementPayload) => Promise<void>;
  initial: Partial<Abonnement>;
  title: string;
};

//export function AbonnementRenewForm({})

export default function AbonnementForm({
  visible,
  onHide,
  onSubmit,
  initial = {},
  title = "Créer un abonnement",
}: Props) {
  const [prix_abonnement, setPrix_abonnement] = useState<number>(
    initial.prix_abonnement || 0
  );
  const [user, setUser] = useState<User | null>(initial.membre || null);
  const [mode_paiement, setMode_paiement] = useState<Mode_paiement>(
    initial.mode_paiement || "CASH"
  );
  const [nombre_mois, setNombre_mois] = useState<number>(
    initial.nombre_mois || 1
  );
  const [loading, setLoading] = useState(false);
  const [allMembres, setAllMembres] = useState<User[]>([]);
  /*
  useEffect(() => {
    setDate_debut(initial.date_debut || "");
    setDate_fin(initial.date_fin || "");
    setPrix_abonnement(initial.prix_abonnement || 0);
    setUser(initial.membre || null);
    setMode_paiement(initial.mode_paiement || null);
    setNombre_mois(initial.nombre_mois || 0);
  }, [visible, initial]);
  */

  useEffect(() => {
    getUsers().then((data) => setAllMembres(data));
  }, []);

  const handle = async () => {
    // CHANGEMENT: Validation des champs obligatoires
    if (!user) {
      alert("Veuillez sélectionner un membre");
      return;
    }
    if (!nombre_mois || nombre_mois < 1) {
      alert("Le nombre de mois doit être au moins 1");
      return;
    }
    if (!prix_abonnement || prix_abonnement <= 0) {
      alert("Le prix doit être supérieur à 0");
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        prix_abonnement,
        membre: user?._id,
        mode_paiement: "CASH",
        nombre_mois,
      });
      onHide();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      header={title}
      visible={visible}
      style={{ width: "450px" }}
      onHide={onHide}
    >
      <div className="space-y-4">
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">Membre</label>
            <p className="text-red-600">*</p>
          </div>
          <Dropdown
            value={user}
            options={allMembres}
            onChange={(e) => setUser(e.value)}
            optionLabel="nom"
            placeholder="Sélectioner un membre"
            className="border-red-300 w-full  border-2  mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            required
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">
              Nombre de mois
            </label>
            <p className="text-red-600">*</p>
          </div>
          <InputText
            value={String(nombre_mois)}
            onChange={(e) =>
              setNombre_mois(Number((e.target as HTMLInputElement).value))
            }
            className="border-red-300 w-full h-10 border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            required
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">
              Prix abonnement
            </label>
            <p className="text-red-600">*</p>
          </div>
          <InputText
            value={String(prix_abonnement)}
            onChange={(e) =>
              setPrix_abonnement(Number((e.target as HTMLInputElement).value))
            }
            className="border-red-300 w-full h-10 border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4"
            required
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">
              Mode de paiement
            </label>

            <p className="text-red-600">*</p>
          </div>
          <Dropdown
            value={mode_paiement}
            options={optionMode_paiement}
            onChange={(e) => setMode_paiement(e.value)}
            placeholder="Sélectionner un mode de paiement"
            className="border-red-300 w-full  border-2  mx-2 focus-within:border-red-500 focus:ring-0 focus:border-4 "
          />
        </div>
        <div className="flex  gap-2 pt-2">
          <Button
            label="Annuler"
            onClick={onHide}
            className="p-button-text text-gray-800 ml-10 bg-gray-300 text-lg w-36 h-10 hover:bg-gray-400"
          />
          <Button
            label={loading ? "Création..." : "Enregistrer"}
            onClick={handle}
            disabled={loading}
            className="ml-10  text-red-800 bg-red-200 text-lg w-36 h-10 hover:bg-red-300"
          />
        </div>
      </div>
    </Dialog>
  );
}
