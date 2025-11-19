import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { Notification } from "../../interfaces";
import { Badge } from "primereact/badge";

type Props = {
  visible: boolean;
  onHide: () => void;
  notification: Notification | null;
  onMarquerCommeLu?: (id: string) => void;
};

export default function NotificationDetails({
  visible,
  onHide,
  notification,
  onMarquerCommeLu,
}: Props) {
  if (!notification) return null;

  const getStatusBadge = (estLu: boolean) => {
    return estLu ? (
      <Badge value="Lu" severity="success" />
    ) : (
      <Badge value="Non lu" severity="warning" />
    );
  };

  const getTypeNotificationText = (type: string) => {
    const types: { [key: string]: string } = {
      COTISATION: "Cotisation",
      ABONNEMENT: "Abonnement",
      REVENU: "Revenu",
      DEPENSE: "Dépense",
      INSCRIPTION: "Inscription",
    };
    return types[type] || type;
  };

  return (
    <Dialog
      header={`Détails de la notification`}
      visible={visible}
      style={{ width: "500px" }}
      onHide={onHide}
      footer={
        <div className="flex justify-end gap-2">
          {onMarquerCommeLu && !notification.estLu && (
            <Button
              label="Marquer comme lu"
              onClick={() => onMarquerCommeLu(notification._id)}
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
            Information de la notification
          </h3>
          <div className="grid grid-cols-1 gap-2 text-sm">
            <div>
              <span className="font-semibold">Titre:</span>
              <p>{notification.titre}</p>
            </div>
            <div>
              <span className="font-semibold">Contenu:</span>
              <p className="whitespace-pre-wrap">{notification.contenu}</p>
            </div>
            <div>
              <span className="font-semibold">Type:</span>
              <p>{getTypeNotificationText(notification.type_notification)}</p>
            </div>
            {notification.context && (
              <div>
                <span className="font-semibold">Contexte:</span>
                <p>{notification.context}</p>
              </div>
            )}
            <div>
              <span className="font-semibold">Statut:</span>
              <p>{getStatusBadge(notification.estLu)}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="font-semibold text-green-800 mb-2">
            Informations de destination
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="font-semibold">Destinataire:</span>
              <span>
                {typeof notification.destinataire === "string"
                  ? "Destinataire inconnu"
                  : `${notification.destinataire.prenom} ${notification.destinataire.nom}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold">Gym:</span>
              <span>
                {typeof notification.gym === "string"
                  ? "Gym inconnu"
                  : notification.gym.nom}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-800 mb-2">
            Dates importantes
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="font-semibold">Date d'envoi:</span>
              <span>
                {new Date(notification.date_envoi).toLocaleDateString("fr-FR")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold">Créé le:</span>
              <span>
                {notification.createdAt
                  ? new Date(notification.createdAt).toLocaleDateString("fr-FR")
                  : "Non disponible"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold">Mis à jour:</span>
              <span>
                {notification.updatedAt
                  ? new Date(notification.updatedAt).toLocaleDateString("fr-FR")
                  : "Non disponible"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
