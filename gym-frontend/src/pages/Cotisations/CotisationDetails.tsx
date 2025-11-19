import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { Cotisation } from "../../interfaces";
import { Badge } from "primereact/badge";

type Props = {
  visible: boolean;
  onHide: () => void;
  cotisation: Cotisation | null;
  onPayer?: (id: string, montant: number) => void;
};

export default function CotisationDetails({
  visible,
  onHide,
  cotisation,
  onPayer,
}: Props) {
  if (!cotisation) return null;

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

  const getStatusBadge = (status: string) => {
    return status === "PAYER" ? (
      <Badge value="Payé" severity="success" />
    ) : (
      <Badge value="Non payé" severity="warning" />
    );
  };

  const getMembreName = () => {
    try {
      // Vérifier d'abord si membre est null ou undefined
      if (!cotisation.membre) {
        return "Membre non spécifié";
      }

      if (typeof cotisation.membre === "string") {
        return "Membre inconnu";
      } else {
        // Vérifier que l'objet membre a les propriétés nécessaires
        if (!cotisation.membre.prenom || !cotisation.membre.nom) {
          return "Membre (données incomplètes)";
        }
        return `${cotisation.membre.prenom} ${cotisation.membre.nom}`;
      }
    } catch (error) {
      console.error("Erreur dans getMembreName:", error);
      return "Erreur affichage membre";
    }
  };

  // Fonction utilitaire pour obtenir le nom de l'admin avec gestion d'erreur complète
  const getAdminName = () => {
    try {
      // Vérifier d'abord si admin est null ou undefined
      if (!cotisation.admin) {
        return "Admin non spécifié";
      }

      if (typeof cotisation.admin === "string") {
        return "Admin inconnu";
      } else {
        // Vérifier que l'objet admin a les propriétés nécessaires
        if (!cotisation.admin.prenom || !cotisation.admin.nom) {
          return "Admin (données incomplètes)";
        }
        return `${cotisation.admin.prenom} ${cotisation.admin.nom}`;
      }
    } catch (error) {
      console.error("Erreur dans getAdminName:", error);
      return "Erreur affichage admin";
    }
  };

  return (
    <Dialog
      header={`Détails de la cotisation`}
      visible={visible}
      style={{ width: "500px" }}
      onHide={onHide}
      footer={
        <div className="flex justify-end gap-2">
          {onPayer && cotisation.status === "NON_PAYER" && (
            <Button
              label="Payer"
              onClick={() => onPayer(cotisation._id, cotisation.montant)}
              className="p-button-success"
            />
          )}
          <Button label="Fermer" onClick={onHide} className="p-button-text" />
        </div>
      }
    >
      <div className="space-y-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">
            Information de la cotisation
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="font-medium">Titre:</span>
              <p>{cotisation.titre}</p>
            </div>
            <div>
              <span className="font-medium">Statut:</span>
              <p>{getStatusBadge(cotisation.status)}</p>
            </div>
            <div>
              <span className="font-medium">Montant:</span>
              <p>{cotisation.montant} FCFA</p>
            </div>
            <div>
              <span className="font-medium">Montant total:</span>
              <p>{cotisation.montant_total} FCFA</p>
            </div>
            <div>
              <span className="font-medium">Mode de paiement:</span>
              <p>{getModePaiementText(cotisation.mode_paiement)}</p>
            </div>
            <div>
              <span className="font-medium">Membre:</span>
              <p>{getMembreName()}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="font-semibold text-green-800 mb-2">
            Période de cotisation
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Date de début:</span>
              <span>
                {new Date(cotisation.date_debut).toLocaleDateString("fr-FR")}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Date de fin:</span>
              <span>
                {new Date(cotisation.date_fin).toLocaleDateString("fr-FR")}
              </span>
            </div>
            {cotisation.date_payer && (
              <div className="flex justify-between">
                <span>Date de paiement:</span>
                <span>
                  {new Date(cotisation.date_payer).toLocaleDateString("fr-FR")}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-800 mb-2">
            Informations administratives
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Créé par:</span>
              <span>{getAdminName()}</span>
            </div>
            <div className="flex justify-between">
              <span>Créé le:</span>
              <span>
                {cotisation.createdAt
                  ? new Date(cotisation.createdAt).toLocaleDateString("fr-FR")
                  : "Non disponible"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Mis à jour:</span>
              <span>
                {cotisation.updatedAt
                  ? new Date(cotisation.updatedAt).toLocaleDateString("fr-FR")
                  : "Non disponible"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
