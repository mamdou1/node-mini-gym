import React, { useEffect, useState } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import type { Revenu, Mode_paiement } from "../../interfaces";
import { InputTextarea } from "primereact/inputtextarea";

type Props = {
  visible: boolean;
  onHide: () => void;
  onSubmit: (data: Partial<Revenu>) => Promise<void>;
  initial?: Partial<Revenu>;
  title?: string;
};

const modePaiementOptions: Mode_paiement[] = [
  "CASH",
  "ORANG_MONEY",
  "MOOV_MONEY",
  "WAVE",
  "SAMA_MONEY",
];

export default function RevenuForm({
  visible,
  onHide,
  onSubmit,
  initial = {},
  title = "Créer un revenu",
}: Props) {
  const [titre, setTitre] = useState(initial.titre || "");
  const [description, setDescription] = useState(initial.description || "");
  const [montant, setMontant] = useState(initial.montant || 0);
  const [mode_paiement, setModePaiement] = useState<Mode_paiement>(
    initial.mode_paiement || "CASH"
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setTitre(initial.titre || "");
      setDescription(initial.description || "");
      setMontant(initial.montant || 0);
      setModePaiement(initial.mode_paiement || "CASH");
    }
  }, [visible]);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onSubmit({
        titre,
        description,
        montant,
        mode_paiement,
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
            <label className="block text-ms mb-1 font-bold">Description</label>
            <p className="text-red-600">*</p>
          </div>
          <InputTextarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className=" border-red-300 w-full border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            placeholder="Entré la description"
            required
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
