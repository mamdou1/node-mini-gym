import { Dialog } from "primereact/dialog";
import React from "react";
import { Button } from "primereact/button";
import { Abonnement } from "../../interfaces";

type Props = {
  visible: boolean;
  onHide: () => void;
  abonnement: Abonnement | null;
};

export default function AbonnementDetails({
  visible,
  onHide,
  abonnement,
}: Props) {
  if (!abonnement) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "EN_COURS":
        return "bg-green-100 text-green-800";
      case "BIENTOT_EXIERER":
        return "bg-yellow-100 text-yellow-800";
      case "EXPIRE":
        return "bg-red-100 text-red-800";
      case "RESILIER":
        return "bg-gray-100 text-gray-800";
      case "PAUSE":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-purpose-100 text-purpose-800";
    }
  };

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
      header={`Détails de l'abonnement`}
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
        {/*Information du membre */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">
            Information du membre
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="font-medium">Nom complet:</span>
              <p>
                {abonnement.membre.prenom} {abonnement.membre.nom}
              </p>
            </div>
            <div>
              <span className="font-medium">Téléphone</span>
              <p>{abonnement.membre.telephone}</p>
            </div>
            {abonnement.membre.email && (
              <div className="col-span-2">
                <span className="font-medium">Email:</span>
                <p>{abonnement.membre.email}</p>
              </div>
            )}
          </div>
        </div>
        {/*Information de l'abonnement */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-800 mb-2">
            Information de l'abonnement
          </h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="font-medium">Prix</span>
              <p>{abonnement.prix_abonnement}</p>
            </div>
            <div>
              <span className="font-medium">Durée</span>
              <p>{abonnement.nombre_mois} mois</p>
            </div>
            <div>
              <span className="font-medium">Date début</span>
              <p>
                {abonnement.date_debut
                  ? new Date(abonnement.date_debut).toLocaleDateString("fr-Fr")
                  : "Non disponibe"}
              </p>
            </div>
            <div>
              <span className="font-medium">Date fin</span>
              <p>
                {abonnement.date_fin
                  ? new Date(abonnement.date_fin).toLocaleDateString("fr-Fr")
                  : "Non disponible"}
              </p>
            </div>
            <div>
              <span className="font-medium">Mode de paiement</span>
              <p>{getModePaiementText(abonnement.mode_paiement)}</p>
            </div>
            <div>
              <span className="font-medium mr-2">Statut:</span>
              <span
                className={` px-2 py-1 rounded text-sm ${getStatusColor(
                  abonnement.status_abonnement
                )}`}
              >
                {abonnement.status_abonnement}
              </span>
            </div>
          </div>
        </div>

        {/*Dates importantes */}
        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="hont-semibold text-green-800 mb-2">
            Dates importantes
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Crée le:</span>
              <span>
                {abonnement.createdAt
                  ? new Date(abonnement.createdAt).toLocaleDateString("fr-Fr")
                  : "Non disponible"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Mis à jour:</span>
              <span>
                {abonnement.updatedAt
                  ? new Date(abonnement.updatedAt).toLocaleDateString("fr-Fr")
                  : "Non disponible"}
              </span>
            </div>
          </div>
        </div>

        {/*Jours restants (si actifs) */}
        {abonnement.status_abonnement === "EN_COURS" && abonnement.date_fin && (
          <div className="bg-orange-50 p-4 rounded-lg">
            <h3 className="font-semibold text-orange-600 mb-2">
              Jours restants
            </h3>
            <div className="text-center">
              <span className="text-2xl font-bold text-orange-600">
                {Math.ceil(
                  (new Date(abonnement.date_fin).getTime() -
                    new Date().getTime()) /
                    (1000 * 60 * 60 * 24)
                )}{" "}
                Jours
              </span>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
