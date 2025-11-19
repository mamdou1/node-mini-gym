import { useState, useEffect, useCallback } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { Depense, Modes_paiement, Type } from "../../interfaces";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Toast } from "primereact/toast";
import { createModePaiement, getModePaiement } from "../../api/mode_paiement";
import { createType, getType } from "../../api/type";

type Props = {
  visible: boolean;
  onHide: () => void;
  onSubmit: (data: Partial<Depense>) => Promise<void>;
  initial?: Partial<Depense>;
  title?: string;
  toastRef?: React.RefObject<Toast | null>;
};

// Fonction utilitaire pour obtenir l'ID en toute sécurité
const getSafeId = (item: string | Type | undefined): string => {
  if (!item) return "";
  return typeof item === "string" ? item : item._id || "";
};

// Fonction utilitaire pour obtenir le nom en toute sécurité
// const getSafeNom = (item: string | Type | undefined): string => {
//   if (!item) return "";
//   return typeof item === "string" ? item : item.nom || "";
// };

export default function DepenseForm({
  visible,
  onHide,
  onSubmit,
  initial = {},
  title = "Créer une dépense",
  toastRef,
}: Props) {
  const [type, setType] = useState<string>("");
  const [description, setDescription] = useState(initial.description || "");
  const [montant, setMontant] = useState(initial.montant || 0);
  const [mode_paiement, setModePaiement] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const [showAjoutMode, setShowAjoutMode] = useState(false);
  const [modesPaiement, setModesPaiement] = useState<Modes_paiement[]>([]);
  const [nouveauMode, setNouveauMode] = useState("");
  const [loadingModes, setLoadingModes] = useState(false);
  const [ajoutLoading, setAjoutLoading] = useState(false);

  const [showAjoutType, setShowAjoutType] = useState(false);
  const [types, setTypes] = useState<Type[]>([]);
  const [nouveauType, setNouveauType] = useState("");
  const [loadingType, setLoadingType] = useState(false);
  const [ajoutTypeLoading, setTypeAjoutLoading] = useState(false);

  // Charger les modes de paiement
  const chargerModesPaiement = useCallback(async () => {
    setLoadingModes(true);
    try {
      const data = await getModePaiement();
      setModesPaiement(data.modes || []);
    } catch (err) {
      console.error("Erreur chargement modes paiement:", err);
      toastRef?.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les modes de paiement",
      });
    } finally {
      setLoadingModes(false);
    }
  }, [toastRef]);

  // Charger les types de dépense
  const chargerType = useCallback(async () => {
    setLoadingType(true);
    try {
      const data = await getType();
      setTypes(data.type || []);
    } catch (err) {
      console.error("Erreur chargement type de dépense:", err);
      toastRef?.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les types de dépense",
      });
    } finally {
      setLoadingType(false);
    }
  }, [toastRef]);

  // CORRECTION : Initialisation sécurisée
  useEffect(() => {
    if (visible) {
      // Utiliser les fonctions utilitaires pour l'initialisation
      setType(getSafeId(initial.type as string | Type | undefined));
      setDescription(initial.description || "");
      setMontant(initial.montant || 0);
      setModePaiement(
        getSafeId(initial.mode_paiement as string | Modes_paiement | undefined)
      );
      setNouveauMode("");
      setNouveauType("");
      // setShowAjoutMode(false);
      // setShowAjoutType(false);
    }
  }, [visible]);

  // Charger les données
  useEffect(() => {
    if (visible) {
      chargerModesPaiement();
      chargerType();
    }
  }, [visible, chargerModesPaiement, chargerType]);

  const ajouterNouveauMode = async () => {
    if (!nouveauMode.trim()) {
      toastRef?.current?.show({
        severity: "warn",
        summary: "Attention",
        detail: "Veuillez saisir un nom de mode de paiement",
      });
      return;
    }

    setAjoutLoading(true);
    try {
      const response = await createModePaiement({
        nom: nouveauMode.trim().toUpperCase(),
      });

      // Ajouter le nouveau mode à la liste
      setModesPaiement((prev) => [...prev, response.mode]);

      // CORRECTION : Utiliser response.mode._id directement
      setModePaiement(response.mode._id);

      // Réinitialiser et fermer le formulaire d'ajout
      setNouveauMode("");
      setShowAjoutMode(false);

      toastRef?.current?.show({
        severity: "success",
        summary: "Succès",
        detail: "Mode de paiement ajouté avec succès",
      });
    } catch (err: any) {
      console.error("Erreur ajout mode paiement:", err);
      toastRef?.current?.show({
        severity: "error",
        summary: "Erreur",
        detail:
          err?.response?.data?.message ||
          "Impossible d'ajouter ce mode de paiement",
      });
    } finally {
      setAjoutLoading(false);
    }
  };

  const ajouterNouveauType = async () => {
    if (!nouveauType.trim()) {
      toastRef?.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Veuillez saisir un type de dépense",
      });
      return;
    }
    setTypeAjoutLoading(true);
    try {
      const response = await createType({
        nom: nouveauType.trim().toUpperCase(),
      });

      // Ajouter le nouveau type de dépense à la liste
      setTypes((prev) => [...prev, response.type]);

      // CORRECTION : Utiliser response.type._id directement
      setType(response.type._id);

      // Réinitialiser et fermer le formulaire d'ajout
      setNouveauType("");
      setShowAjoutType(false);

      toastRef?.current?.show({
        severity: "success",
        summary: "Succès",
        detail: "Type de dépense ajouté avec succès",
      });
    } catch (err: any) {
      console.error("Erreur ajout type de dépense:", err);
      toastRef?.current?.show({
        severity: "error",
        summary: "Erreur",
        detail:
          err?.response?.data?.message || "Veuillez saisir un type de dépense",
      });
    } finally {
      setTypeAjoutLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!type || !description.trim() || montant <= 0 || !mode_paiement) {
      toastRef?.current?.show({
        severity: "warn",
        summary: "Attention",
        detail: "Veuillez remplir tous les champs obligatoires",
      });
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        type, // ✅ C'est maintenant l'ID du type
        description,
        montant,
        mode_paiement, // ✅ C'est maintenant l'ID du mode de paiement
      });
      onHide();
    } catch (err) {
      console.error("Erreur soumission:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      header={title}
      visible={visible}
      style={{ width: "500px" }}
      onHide={onHide}
    >
      <div className="space-y-4">
        {/* Section Type de dépense */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex">
              <label className="block text-sm font-bold">Type de dépense</label>
              <p className="text-red-600">*</p>
            </div>
            <Button
              icon="pi pi-plus"
              className="p-button-text p-button-sm"
              onClick={() => setShowAjoutType(!showAjoutType)}
              tooltip="Ajouter un nouveau type de dépense"
              tooltipOptions={{ position: "top" }}
            />
          </div>

          {/* Formulaire d'ajout de nouveau type */}
          {showAjoutType && (
            <div className="mb-3 p-3 bg-blue-50 rounded-md">
              <label className="block text-sm font-medium mb-2 text-blue-800">
                Nouveau type de dépense
              </label>
              <div className="flex gap-2">
                <InputText
                  value={nouveauType}
                  onChange={(e) => setNouveauType(e.target.value)}
                  placeholder="EX: ACHAT, IMPREVUS"
                  className="flex-1"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") ajouterNouveauType();
                  }}
                />
                <Button
                  icon="pi pi-check"
                  className="p-button-success"
                  onClick={ajouterNouveauType}
                  loading={ajoutTypeLoading}
                  disabled={!nouveauType.trim()}
                />
                <Button
                  icon="pi pi-times"
                  className="p-button-secondary"
                  onClick={() => {
                    setShowAjoutType(false);
                    setNouveauType("");
                  }}
                />
              </div>
            </div>
          )}

          <Dropdown
            value={type}
            options={types}
            optionLabel="nom"
            optionValue="_id"
            onChange={(e) => {
              console.log("Type sélectionné:", e.value);
              setType(e.value);
            }}
            className="border-red-300 w-full border-2 focus:border-red-200 focus:ring-0 focus:border-4"
            placeholder="Sélectionnez un type de dépense"
            loading={loadingType}
          />
        </div>

        {/* Section Description */}
        <div>
          <div className="flex">
            <label className="block text-sm mb-1 font-bold">Description</label>
            <p className="text-red-600">*</p>
          </div>
          <InputTextarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="border-red-300 w-full  border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4"
            placeholder="Entrez la description"
            required
          />
        </div>

        {/* Section Montant */}
        <div>
          <div className="flex">
            <label className="block text-sm mb-1 font-bold">
              Montant (FCFA)
            </label>
            <p className="text-red-600">*</p>
          </div>
          <input
            type="number"
            value={montant}
            onChange={(e) => setMontant(Number(e.target.value))}
            className="border-red-300 w-full h-10 border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4  rounded-md"
            placeholder="Entrez le montant"
            required
            min="0"
          />
        </div>

        {/* Section Mode de paiement */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex">
              <label className="block text-ms font-bold">
                Mode de paiement
              </label>
              <p className="text-red-600">*</p>
            </div>
            <Button
              icon="pi pi-plus"
              className="p-button-text p-button-sm"
              onClick={() => setShowAjoutMode(!showAjoutMode)}
              tooltip="Ajouter un nouveau mode de paiement"
              tooltipOptions={{ position: "top" }}
            />
          </div>

          {/* Formulaire d'ajout de nouveau mode */}
          {showAjoutMode && (
            <div className="mb-3 p-3 bg-blue-50 rounded-md">
              <label className="block text-sm font-medium mb-2 text-blue-800">
                Nouveau mode de paiement
              </label>
              <div className="flex gap-2">
                <InputText
                  value={nouveauMode}
                  onChange={(e) => setNouveauMode(e.target.value)}
                  placeholder="Ex: PAYPAL, VISA..."
                  className="flex-1"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") ajouterNouveauMode();
                  }}
                />
                <Button
                  icon="pi pi-check"
                  className="p-button-success"
                  onClick={ajouterNouveauMode}
                  loading={loading}
                  disabled={!nouveauMode.trim()}
                />
                <Button
                  icon="pi pi-times"
                  className="p-button-secondary"
                  onClick={() => {
                    setShowAjoutMode(false);
                    setNouveauMode("");
                  }}
                />
              </div>
            </div>
          )}

          <Dropdown
            value={mode_paiement}
            options={modesPaiement}
            optionLabel="nom" // affiche le nom
            optionValue="_id"
            onChange={(e) => {
              console.log("Valeur sélectionnée:", e.value); // Pour debug
              setModePaiement(e.value);
            }}
            className="border-red-300 w-full border-2 focus:border-red-200 focus:ring-0 focus:border-4"
            placeholder="Sélectionnez un mode de paiement"
          />
        </div>

        {/* Boutons d'action */}
        <div className="flex  gap-2 pt-2">
          <Button
            label="Annuler"
            onClick={onHide}
            className="p-button-text text-gray-800 ml-10 bg-gray-300 text-lg w-36 h-10 hover:bg-gray-400"
            disabled={loading}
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
