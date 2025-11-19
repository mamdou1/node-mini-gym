import { useState, useEffect, useRef } from "react";
import Layout from "../../components/Layout";
import DepenseForm from "./DepenseForm";
import type { Depense } from "../../interfaces";
import DepenseDetails from "./DepenseDetails";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import {
  createDepense,
  getDepense,
  updateDepense,
  deleteDepense,
} from "../../api/depense";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { confirmDialog } from "primereact/confirmdialog";
import { useAuth } from "../../context/AuthContext";
import { Mode_paiement } from "../../interfaces";
import Pagination from "../../components/Pagination";

export default function DepensePage() {
  const [allDepenses, setAllDepenses] = useState<Depense[]>([]);
  const [selectedDepense, setSelectedDepense] = useState<Depense | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState<Partial<Depense> | null>(null);
  const toast = useRef<Toast>(null);
  const { user } = useAuth();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Mode_paiement | "">("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [champDeTrie, setChampDeTrie] =
    useState<keyof Depense>("mode_paiement");
  const [OrdreDeTrie, setOrdreDeTrie] = useState<"asc" | "desc">("asc");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const affichage = async () => {
    setLoading(true);
    try {
      const data = await getDepense();
      setAllDepenses(data);
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les depense",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    affichage();
  }, []);

  const onCreate = async (payload: Partial<Depense>) => {
    try {
      const res = await createDepense(payload);
      const saved = res.depense;
      setAllDepenses((s) => [
        { ...saved, id: saved._id || crypto.randomUUID() },
        ...s,
      ]);
      toast.current?.show({
        severity: "success",
        summary: "OK",
        detail: "Depense créé avec succès",
      });
    } catch (err: any) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: err?.response?.data?.message || "Erreur lors de la création",
      });
    }
  };

  const onEdit = async (payload: Partial<Depense>) => {
    if (!editing || !editing._id) return;

    try {
      const updated = await updateDepense(editing._id, {
        // ✅ si c'est un objet, on prend son _id, sinon on garde la string
        type:
          typeof payload.type === "string" ? payload.type : payload.type?._id,
        description: payload.description,
        montant: payload.montant,
        mode_paiement:
          typeof payload.mode_paiement === "string"
            ? payload.mode_paiement
            : payload.mode_paiement?._id,
      });

      setAllDepenses((s) =>
        s.map((r) => (r._id === updated._id ? updated : r))
      );

      toast.current?.show({
        severity: "success",
        summary: "OK",
        detail: "Dépense mise à jour avec succès.",
      });
      setEditing(null);
    } catch (err: any) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail:
          err?.response?.data?.message || "Erreur lors de la modification",
      });
    }
  };

  const handleDelete = async (id: string) => {
    confirmDialog({
      message: "Confirmer la suppression ?",
      header: "Confirmation",
      icon: "pi pi-exclamation-triangle",
      accept: async () => {
        try {
          await deleteDepense(id);
          setAllDepenses((s) => s.filter((r) => r._id !== id));
          toast.current?.show({
            severity: "success",
            summary: "Supprimé",
            detail: "Depense supprimé",
          });
        } catch (err: any) {
          toast.current?.show({
            severity: "error",
            summary: "Erreur",
            detail: err?.response?.data?.message || "Impossible de supprimer",
          });
        }
      },
    });
  };

  // Options pour le filtre de mode de paiement - CORRIGÉ
  const statusOption = [
    { label: "Tous les modes de paiement", value: "" },
    { label: "Espèce", value: "CASH" },
    { label: "Moov money", value: "MOOV_MONEY" },
    { label: "Orange money", value: "ORANGE_MONEY" },
    { label: "Wave", value: "WAVE" },
    { label: "Sama money", value: "SAMA_MONEY" },
  ];

  // Options pour le tri
  const trieOption = [
    { label: "Tritre (A-Z)", value: "titre-asc" },
    { label: "Tritre (Z-A)", value: "titre-desc" },
    { label: "Description (A-Z)", value: "description-asc" },
    { label: "Description (Z-A)", value: "description-desc" },
  ];

  const trierUsers = (depenses: Depense[]) => {
    return [...depenses].sort((a, b) => {
      let aValue =
        champDeTrie === "mode_paiement"
          ? typeof a.mode_paiement === "string"
            ? a.mode_paiement
            : a.mode_paiement?.nom || ""
          : champDeTrie === "type"
          ? typeof a.type === "string"
            ? a.type
            : a.type?.nom || ""
          : a[champDeTrie];

      let bValue =
        champDeTrie === "mode_paiement"
          ? typeof b.mode_paiement === "string"
            ? b.mode_paiement
            : b.mode_paiement?.nom || ""
          : champDeTrie === "type"
          ? typeof b.type === "string"
            ? b.type
            : b.type?.nom || ""
          : b[champDeTrie];

      // Gérer les valeurs nulles ou undefined
      if (aValue === null || aValue === undefined) aValue = "";
      if (bValue === null || bValue === undefined) bValue = "";

      // Convertir en string pour la comparaison
      const aString = String(aValue).toLowerCase();
      const bString = String(bValue).toLowerCase();

      if (OrdreDeTrie === "asc") {
        return aString.localeCompare(bString, "fr");
      } else {
        return bString.localeCompare(aString, "fr");
      }
    });
  };

  const filteredDepenses = allDepenses.filter((d) => {
    // Filtre par recherche texte
    const typeName = typeof d.type === "string" ? d.type : d.type?.nom || "";
    const matchesSearch = [typeName, d.description]
      .join("")
      .toLowerCase()
      .includes(query.toLowerCase());

    // Filtre par mode de paiement
    const modePaiementName =
      typeof d.mode_paiement === "string"
        ? d.mode_paiement
        : d.mode_paiement?.nom || "";

    const matchesMode_paiement =
      statusFilter === "" || modePaiementName === statusFilter;

    return matchesSearch && matchesMode_paiement;
  });

  // Appliquer le trie aux utilisateur filtrés
  const trieEtFiltrerDepenses = trierUsers(filteredDepenses);

  // Pagination
  const paginatedDepense = trieEtFiltrerDepenses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const clearFiters = () => {
    setQuery("");
    setStatusFilter("");
    setChampDeTrie("mode_paiement");
    setOrdreDeTrie("asc");
  };

  // Obtenir l'icône de trie dans l'en têtes
  const getTrieIcon = (field: keyof Depense) => {
    if (champDeTrie !== field) return "pi pi-sort-alt";
    return OrdreDeTrie === "asc"
      ? "pi pi-sort-amount-up"
      : "pi pi-sort-amount-down";
  };

  // Fonction pour trier en cliquant sur les en-têtes
  const handleHeaderClick = (field: keyof Depense) => {
    if (champDeTrie === field) {
      // Inverser l'ordre si on clique sur le même champ
      setOrdreDeTrie(OrdreDeTrie === "asc" ? "desc" : "asc");
    } else {
      // Nouveau champ, ordre ascendant par défaut
      setChampDeTrie(field);
      setOrdreDeTrie("asc");
    }
  };

  const handleDetails = (depense: Depense) => {
    setDetailsVisible(true);
    setSelectedDepense(depense);
  };

  const handleCloseDetails = () => {
    setDetailsVisible(false);
    setSelectedDepense(null);
  };

  return (
    <Layout>
      <Toast ref={toast} />
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">Dépense</h1>
          <p className="text-lg">
            Cette interface regroupe la liste de toute les dépenses de la salle
          </p>
        </div>
        <div className="flex items-center gap-2">
          {user?.role === "ADMIN" && (
            <Button
              className="bg-red-400 text-white h-10 w-50 p-4 rounded-2xl hover:bg-red-200 hover:text-red-700"
              label="Nouveau depense"
              icon="pi pi-plus"
              onClick={() => {
                setEditing(null);
                setFormVisible(true);
              }}
            />
          )}
        </div>
      </div>

      <div className="p-4 flex justify-center items-center mb-4 gap-2">
        <InputText
          className="border-red-300 w-full h-10 border-2 p-2 focus:border-red-200 focus:ring-0 focus:border-4 rounded-md"
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher par titre..."
          value={query}
        />

        <div className="w-64">
          <Dropdown
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.value)}
            options={statusOption}
            optionLabel="label"
            placeholder="Mode de paiement"
            className="w-full h-10"
          />
        </div>

        {(query ||
          statusFilter ||
          champDeTrie !== "type" ||
          OrdreDeTrie !== "asc") && (
          <Button
            icon="pi pi-times"
            className="p-button-text"
            onClick={clearFiters}
            tooltip="Effacer tous les filtres"
            tooltipOptions={{ position: "bottom" }}
          />
        )}
      </div>

      {/* Indicateur de filtres actifs */}
      {(query ||
        statusFilter ||
        champDeTrie !== "type" ||
        OrdreDeTrie !== "asc") && (
        <div className="px-4 mb-4 text-sm text-gray-600">
          <div className="flex items-center gap-4">
            <span>
              {filteredDepenses.length} résultat(s) sur {allDepenses.length}
            </span>
            <div className="flex items-center gap-2">
              {query && (
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                  Recherche: "{query}"
                </span>
              )}
              {statusFilter && (
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                  Mode:{" "}
                  {statusOption.find((r) => r.value === statusFilter)?.label}
                </span>
              )}
              {(champDeTrie !== "type" || OrdreDeTrie !== "asc") && (
                <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm">
                  Tri:{" "}
                  {
                    trieOption.find(
                      (s) => s.value === `${champDeTrie}-${OrdreDeTrie}`
                    )?.label
                  }
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded shadow overflow-auto">
        <table className="min-w-full divide-y">
          <thead className="bg-gray-100">
            <tr>
              <th
                className="px-4 py-2 text-left cursor-pointer hover:bg-gray-200"
                onClick={() => handleHeaderClick("type")}
              >
                <div className="flex items-center gap-1">
                  Titre
                  <i className={getTrieIcon("type")} />
                </div>
              </th>
              <th className="px-4 py-2 text-left">Description</th>
              <th className="px-4 py-2 text-left">Montant</th>
              <th className="px-4 py-2 text-left">Mode de paiement</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedDepense.map((depense) => {
              const typeName =
                typeof depense.type === "string"
                  ? depense.type
                  : depense.type?.nom || "-";
              const modePaiementName =
                typeof depense.mode_paiement === "string"
                  ? depense.mode_paiement
                  : depense.mode_paiement?.nom || "-";

              return (
                <tr
                  key={depense._id}
                  className="border-t hover:bg-gray-50 cursor-pointer"
                  onClick={() => handleDetails(depense)}
                >
                  <td className="px-4 py-2">{typeName}</td>
                  <td className="px-4 py-2">{depense.description || "-"}</td>
                  <td className="px-4 py-2">{depense.montant} FCFA</td>
                  <td className="px-4 py-2">{modePaiementName}</td>
                  <td className="px-4 py-2">
                    <div className="flex gap-2">
                      <Button
                        icon="pi pi-pencil"
                        className="p-button-text"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditing(depense);
                          setFormVisible(true);
                        }}
                      />
                      <Button
                        icon="pi pi-trash"
                        className="p-button-text text-red-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(depense._id);
                        }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {loading && <div className="p-4">Chargement...</div>}
      {allDepenses.length === 0 && !loading && (
        <div className="p-4 text-gray-500">Aucun depense</div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalItems={filteredDepenses.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
      />

      <DepenseForm
        visible={formVisible}
        onHide={() => {
          setEditing(null);
          setFormVisible(false);
        }}
        onSubmit={editing ? onEdit : onCreate}
        initial={editing || undefined}
        title={editing ? "Modifier le depense" : "Ajouter un depense"}
        toastRef={toast} // IMPORTANT: Passer la référence du toast
      />

      <DepenseDetails
        visible={detailsVisible}
        onHide={handleCloseDetails}
        depense={selectedDepense}
      />
    </Layout>
  );
}
