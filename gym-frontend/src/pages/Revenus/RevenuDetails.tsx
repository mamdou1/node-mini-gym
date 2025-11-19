import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { Revenu } from "../../interfaces";

type Props = {
  visible: boolean;
  onHide: () => void;
  revenu: Revenu | null;
};

export default function RevenuDetails({ visible, onHide, revenu }: Props) {
  if (!revenu) return null;

  const getModePaiementText = (mode: string) => {
    const modes: { [key: string]: string } = {
      CASH: "Espèces",
      MOOV_MONEY: "Moov money",
      ORANGE_MONEY: "Orange money",
      WAVE: "Wave",
      SAMA_MONEY: "Sama money",
    };
    return modes[mode] || mode;
  };

  return (
    <Dialog
      header={`Détails du revenu`}
      visible={visible}
      style={{ width: "450px" }}
      onHide={onHide}
      footer={
        <div className="flex justify-end">
          <Button label="Fermer" onClick={onHide} className="p-button-text" />
        </div>
      }
    >
      <div className="space-y-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">
            Information du revenu
          </h3>
          <div className="grid grid-cols-1 gap-2 text-sm">
            <div>
              <span className="font-medium">Titre:</span>
              <p>{revenu.titre}</p>
            </div>
            {revenu.description && (
              <div>
                <span className="font-medium">Description:</span>
                <p>{revenu.description}</p>
              </div>
            )}
            <div>
              <span className="font-medium">Montant:</span>
              <p>{revenu.montant} FCFA</p>
            </div>
            <div>
              <span className="font-medium">Mode de paiement:</span>
              <p>{getModePaiementText(revenu.mode_paiement)}</p>
            </div>
            <div>
              <span className="font-medium">Enregistré par:</span>
              <p>
                {revenu.enregistrerPar.prenom} {revenu.enregistrerPar.nom}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="font-semibold text-green-800 mb-2">
            Dates importantes
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Créé le:</span>
              <span>
                {revenu.createdAt
                  ? new Date(revenu.createdAt).toLocaleDateString("fr-FR")
                  : "Non disponible"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Mis à jour:</span>
              <span>
                {revenu.updatedAt
                  ? new Date(revenu.updatedAt).toLocaleDateString("fr-FR")
                  : "Non disponible"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
