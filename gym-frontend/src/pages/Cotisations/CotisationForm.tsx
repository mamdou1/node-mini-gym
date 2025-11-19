import React, { useEffect, useState } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import type { Cotisation, Mode_paiement, User } from "../../interfaces";
import { Calendar } from "primereact/calendar";

type Props = {
  visible: boolean;
  onHide: () => void;
  onSubmit: (data: Partial<Cotisation>) => Promise<void>;
  initial?: Partial<Cotisation>;
  title?: string;
  membres: User[];
};

const modePaiementOptions: Mode_paiement[] = [
  "CASH",
  "ORANG_MONEY",
  "MOOV_MONEY",
  "WAVE",
  "SAMA_MONEY",
];

export default function CotisationForm({
  visible,
  onHide,
  onSubmit,
  initial = {},
  title = "Créer une cotisation",
  membres,
}: Props) {
  const [titre, setTitre] = useState(initial.titre || "");
  const [membre, setMembre] = useState<string>("");
  const [date_debut, setDateDebut] = useState<Date | null>(
    initial.date_debut ? new Date(initial.date_debut) : null
  );
  const [date_fin, setDateFin] = useState<Date | null>(
    initial.date_fin ? new Date(initial.date_fin) : null
  );
  const [montant, setMontant] = useState(initial.montant || 0);
  const [mode_paiement, setModePaiement] = useState<Mode_paiement>(
    initial.mode_paiement || "CASH"
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setTitre(initial.titre || "");
      if (initial.membre) {
        if (typeof initial.membre === "string") {
          setMembre(initial.membre);
        } else {
          setMembre(initial.membre._id);
        }
      } else {
        setMembre("");
      }
      setDateDebut(initial.date_debut ? new Date(initial.date_debut) : null);
      setDateFin(initial.date_fin ? new Date(initial.date_fin) : null);
      setMontant(initial.montant || 0);
      setModePaiement(initial.mode_paiement || "CASH");
    }
  }, [visible]);

  const handleSubmit = async () => {
    if (!membre || !date_debut || !date_fin) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        titre,
        membre,
        date_debut: date_debut.toISOString(),
        date_fin: date_fin.toISOString(),
        montant,
        mode_paiement,
      });
      onHide();
    } finally {
      setLoading(false);
    }
  };

  const membreOptions = membres.map((m) => ({
    label: `${m.prenom} ${m.nom}`,
    value: m._id,
  }));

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
            <label className="block text-ms mb-1 font-bold">Titre</label>
            <p className="text-red-600">*</p>
          </div>
          <InputText
            value={titre}
            onChange={(e) => setTitre((e.target as HTMLInputElement).value)}
            className=" border-red-300 w-full h-10 border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            placeholder="Entré un titre"
            required
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">Membre</label>
            <p className="text-red-600">*</p>
          </div>
          <Dropdown
            value={membre}
            options={membreOptions}
            onChange={(e) => setMembre(e.value)}
            className=" border-red-300 w-full  border-2  mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            placeholder="Sélectionner un membre"
            filter
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">
              Date de début
            </label>
            <p className="text-red-600">*</p>
          </div>
          <Calendar
            value={date_debut}
            onChange={(e) => setDateDebut(e.value as Date)}
            className=" border-red-300 w-full rounded border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            dateFormat="dd/mm/yy"
            showIcon
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">Date de fin</label>
            <p className="text-red-600">*</p>
          </div>
          <Calendar
            value={date_fin}
            onChange={(e) => setDateFin(e.value as Date)}
            className=" border-red-300 w-full rounded border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            dateFormat="dd/mm/yy"
            showIcon
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">
              Montant (FCFA)
            </label>
            <p className="text-red-600">*</p>
          </div>
          <input
            type="number"
            value={montant}
            onChange={(e) =>
              setMontant(Number((e.target as HTMLInputElement).value))
            }
            className=" border-red-300 w-full h-10 border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4  rounded-md"
            required
            min="0"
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
            options={modePaiementOptions}
            onChange={(e) => setModePaiement(e.value)}
            className=" border-red-300 w-full  border-2  mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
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
            onClick={handleSubmit}
            disabled={loading}
            className="ml-10  text-red-800 bg-red-200 text-lg w-36 h-10 hover:bg-red-300"
          />
        </div>
      </div>
    </Dialog>
  );
}
