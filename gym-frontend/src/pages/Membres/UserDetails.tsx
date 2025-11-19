import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { User } from "../../interfaces";

type Props = {
  visible: boolean;
  onHide: () => void;
  user: User | null;
};

export default function UserDetails({ visible, onHide, user }: Props) {
  if (!user) return null;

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
      header={`Details du membre`}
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
        {/* ✅ Photo de profil */}
        {user.photoProfil && (
          <div className="flex justify-center mb-4">
            <img
              src={`http://localhost:5000/uploads/profiles/${user.photoProfil}`}
              alt={`${user.prenom} ${user.nom}`} // ✅ description utile
              className="w-32 h-32 rounded-full border-2 border-gray-300 object-cover"
            />
          </div>
        )}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">
            Information du membre
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="font-medium">Nom complet:</span>
              <p>
                {user.prenom} {user.nom}
              </p>
            </div>
            <div>
              <span className="font-medium">Téléphone</span>
              <p>{user.telephone}</p>
            </div>
            <div>
              <span className="font-medium">Role</span>
              <p>{user.role}</p>
            </div>
            <div>
              <span className="font-medium">Adresse</span>
              <p>{user.adresse}</p>
            </div>
            {user.email && (
              <div className="col-span-2">
                <span className="font-medium">Email:</span>
                <p>{user.email}</p>
              </div>
            )}
            <div>
              <span className="font-medium">Genre</span>
              <p>{user.genre}</p>
            </div>
            <div>
              <span className="font-medium">Mode de paiement</span>
              <p>
                {getModePaiementText(user.mode_paiement)
                  ? getModePaiementText(user.mode_paiement)
                  : "Non defini"}
              </p>
            </div>
            <div>
              <span className="font-medium">Frais d'inscription</span>
              <p>{user.frais_inscription}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="hont-semibold text-green-800 mb-2">
            Dates importantes
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Crée le:</span>
              <span>
                {user.createdAt
                  ? new Date(user.createdAt).toLocaleDateString("fr-Fr")
                  : "Non disponible"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Mis à jour:</span>
              <span>
                {user.updatedAt
                  ? new Date(user.updatedAt).toLocaleDateString("fr-Fr")
                  : "Non disponible"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
