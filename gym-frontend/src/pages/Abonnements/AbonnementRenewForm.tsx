import { useState, useEffect } from "react";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { Dialog } from "primereact/dialog";
import { Renouvellement, Mode_paiement } from "../../interfaces";

type Props = {
  visible: boolean;
  onHide: () => void;
  onSubmit: (data: Partial<Renouvellement>) => Promise<void>;
  initial?: Partial<Renouvellement>;
  title?: string;
};

const optionMode_paiement: Mode_paiement[] = [
  "CASH",
  "MOOV_MONEY",
  "ORANG_MONEY",
  "SAMA_MONEY",
  "WAVE",
];

export default function AbonnementRenewForm({
  visible,
  onHide,
  onSubmit,
  initial = {},
  title = "Rennouvellé un abonnement",
}: Props) {
  const [mode_paiement, setMode_paiement] = useState<Mode_paiement>("CASH");
  const [nombre_mois, setNombre_mois] = useState<number>();
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    setMode_paiement("CASH");
    setNombre_mois(0);
  }, []);

  const handleRenew = async () => {
    setLoading(true);
    try {
      await onSubmit({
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
      <div>
        <label className="block text-sm mb-1">Nombre de mois</label>
        <input
          type="number"
          name="nombre_mois"
          value={nombre_mois}
          onChange={(e) =>
            setNombre_mois(Number((e.target as HTMLInputElement).value))
          }
          className="w-full p-2 border rounded"
        />
      </div>
      <div>
        <label className="block text-sm mb-1">Mode de paiement</label>
        <Dropdown
          value={mode_paiement}
          options={optionMode_paiement}
          onChange={(e) => setMode_paiement(e.value)}
          placeholder="Sélectionner un mode de paiement"
          className="w-full"
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button label="Annuller" onClick={onHide} className="p-button-text" />
        <Button
          label="Enregistrer"
          onClick={handleRenew}
          className="p-button-text"
        />
      </div>
    </Dialog>
  );
}
