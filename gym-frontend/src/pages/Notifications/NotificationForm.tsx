import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { Notification, Type_Notification } from "../../interfaces";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";

type Props = {
  visible: boolean;
  onHide: () => void;
  onSubmit: (data: Partial<Notification>) => Promise<void>;
  initial?: Partial<Notification>;
  title?: string;
};

const typeNotificationOptions: Type_Notification[] = [
  "ABONNEMENT",
  "INSCRIPTION",
  "COTISATION",
  "DEPENSE",
  "REVENU",
];

export default function NotificationForm({
  visible,
  onHide,
  onSubmit,
  initial = {},
  title = "Créer une notification",
}: Props) {
  const [titre, setTitre] = useState(initial.titre || "");
  const [contenu, setContenu] = useState(initial.contenu || "");
  const [type_notification, setTypeNotification] = useState<Type_Notification>(
    initial.type_notification || "ABONNEMENT"
  );
  const [context, setContext] = useState(initial.context || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setTitre(initial.titre || "");
      setContenu(initial.contenu || "");
      setTypeNotification(initial.type_notification || "ABONNEMENT");
      setContext(initial.context || "");
    }
  }, [visible, initial]);

  const handleSubmit = async () => {
    if (!titre || !contenu) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        titre,
        contenu,
        type_notification,
        context,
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
          <label className="block text-sm mb-1">Titre *</label>
          <InputText
            value={titre}
            onChange={(e) => setTitre(e.target.value)}
            className="w-full border"
            placeholder="Titre de la notification"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Contenu *</label>
          <InputTextarea
            value={contenu}
            onChange={(e) => setContenu(e.target.value)}
            className="w-full border"
            rows={4}
            placeholder="Contenu de la notification"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Type de notification</label>
          <Dropdown
            value={type_notification}
            options={typeNotificationOptions}
            onChange={(e) => setTypeNotification(e.value)}
            className="w-full border"
            placeholder="Sélectionner un type"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Contexte</label>
          <InputText
            value={context}
            onChange={(e) => setContext(e.target.value)}
            className="w-full border"
            placeholder="Contexte de la notification"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button label="Annuler" onClick={onHide} className="p-button-text" />
          <Button
            label="Enregistrer"
            onClick={handleSubmit}
            loading={loading}
          />
        </div>
      </div>
    </Dialog>
  );
}
