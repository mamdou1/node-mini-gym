import { useState, useEffect, useRef } from "react";
import Layout from "../../components/Layout";
import RevenuForm from "./RevenuForm";
import type { Revenu, Mode_paiement } from "../../interfaces";
import RevenuDetails from "./RevenuDetails";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import {
  getRevenus,
  createRevenu,
  updateRevenu,
  deleteRevenu,
} from "../../api/revenus";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { confirmDialog } from "primereact/confirmdialog";
import { useAuth } from "../../context/AuthContext";
import Pagination from "../../components/Pagination";

export default function RevenuPage() {
  const [allRevenus, setAllRevenus] = useState<Revenu[]>([]);
  const [selectedRevenu, setSelectedRevenu] = useState<Revenu | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState<Partial<Revenu> | null>(null);
  const toast = useRef<Toast>(null);
  const { user } = useAuth();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Mode_paiement | "">("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [champDeTrie, setChampDeTrie] = useState<keyof Revenu>("mode_paiement");
  const [OrdreDeTrie, setOrdreDeTrie] = useState<"asc" | "desc">("asc");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const affichage = async () => {
    setLoading(true);
    try {
      const data = await getRevenus();
      setAllRevenus(data);
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les revenus",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    affichage();
  }, []);

  const onCreate = async (payload: Partial<Revenu>) => {
    try {
      const saved = await createRevenu(payload);
      setAllRevenus((s) => [saved, ...s]);
      toast.current?.show({
        severity: "success",
        summary: "OK",
        detail: "Revenu créé avec succès",
      });
    } catch (err: any) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: err?.response?.data?.message || "Erreur lors de la création",
      });
    }
  };

  const onEdit = async (payload: Partial<Revenu>) => {
    if (!editing || !editing._id) return;

    try {
      const updated = await updateRevenu(payload, editing._id);
      setAllRevenus((s) => s.map((r) => (r._id === updated._id ? updated : r)));
      toast.current?.show({
        severity: "success",
        summary: "OK",
        detail: "Revenu mis à jour avec succès.",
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
          await deleteRevenu(id);
          setAllRevenus((s) => s.filter((r) => r._id !== id));
          toast.current?.show({
            severity: "success",
            summary: "Supprimé",
            detail: "Revenu supprimé",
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

  // Options pour le filtre de rôle
  const statusOption = [
    { label: "Tous les modes de paiement", value: "" },
    { label: "Espèce", value: "EN_COURS" },
    { label: "Moov money", value: "BIENTOT_EXPIRER" },
    { label: "Orange money", value: "EXPIRE" },
    { label: "Wave", value: "RESILIER" },
    { label: "Sama money", value: "PAUSE" },
  ];

  // Options pour le tri
  const trieOption = [
    { label: "Tritre (A-Z)", value: "titre-asc" },
    { label: "Tritre (Z-A)", value: "titre-desc" },
    { label: "Description (A-Z)", value: "description-asc" },
    { label: "Description (Z-A)", value: "description-desc" },
  ];

  const trierUsers = (depenses: Revenu[]) => {
    return [...depenses].sort((a, b) => {
      let aValue = a[champDeTrie];
      let bValue = b[champDeTrie];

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

  const filteredRevenus = allRevenus.filter((r) => {
    // Filtre par recherche texte
    const matchesSearch = [r.titre, r.description]
      .join("")
      .toLowerCase()
      .includes(query.toLowerCase());

    // Filtre par rôle
    const matchesMode_paiement =
      statusFilter === "" || r.mode_paiement === statusFilter;

    return matchesSearch && matchesMode_paiement;
  });

  // Appliquer le trie aux utilisateur filtrés
  const trieEtFiltrerRevenus = trierUsers(filteredRevenus);

  // Pagination
  const paginatedRevenu = trieEtFiltrerRevenus.slice(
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
  const getTrieIcon = (field: keyof Revenu) => {
    if (champDeTrie !== field) return "pi pi-sort-alt";
    return OrdreDeTrie === "asc"
      ? "pi pi-sort-amount-up"
      : "pi pi-sort-amount-down";
  };

  // Fonction pour trier en cliquant sur les en-têtes
  const handleHeaderClick = (field: keyof Revenu) => {
    if (champDeTrie === field) {
      // Inverser l'ordre si on clique sur le même champ
      setOrdreDeTrie(OrdreDeTrie === "asc" ? "asc" : "desc");
    } else {
      // Nouveau champ, ordre ascendant par défaut
      setChampDeTrie(field);
      setOrdreDeTrie("asc");
    }
  };

  const handleDetails = (revenu: Revenu) => {
    setDetailsVisible(true);
    setSelectedRevenu(revenu);
  };

  const handleCloseDetails = () => {
    setDetailsVisible(false);
    setSelectedRevenu(null);
  };

  return (
    <Layout>
      <Toast ref={toast} />
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">Revenus</h1>
          <p className="text-lg">
            Cette interface regroupe la liste de tout les revenus de la salle
          </p>
        </div>{" "}
        <div className="flex items-center gap-2">
          {user?.role === "ADMIN" && (
            <Button
              className="bg-red-400 text-white h-10 w-50 p-4 rounded-2xl hover:bg-red-200 hover:text-red-700"
              label="Nouveau revenu"
              icon="pi pi-plus"
              onClick={() => {
                setEditing(null);
                setFormVisible(true);
              }}
            />
          )}
        </div>
      </div>

      <div className="p-4 flex justify-center items-center mb-4">
        <InputText
          className=" border-red-300 w-full h-10 border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher par titre..."
          value={query}
        />

        {/* <i
          className="pi pi-filter cursor-pointer hover:bg-blue-100  hover:text-blue-500 p-2 rounded-lg"
          style={{ fontSize: "1.5rem" }}
          onClick={toggleFilterVisible}
        ></i> */}

        {/* Bouton pour effacer les filtres */}
        <div className="w-64">
          <Dropdown
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.value)}
            options={statusOption}
            optionLabel="label"
            placeholder=" Mode de paiement"
            className="w-full h-10"
          />
        </div>
        {(query ||
          statusFilter ||
          champDeTrie !== "titre" ||
          OrdreDeTrie !== "asc") && (
          <Button
            icon="pi pi-times"
            className="p-button-text"
            onClick={clearFiters}
            tooltip="Efficacer tous les filtres"
            tooltipOptions={{ position: "bottom" }}
          />
        )}

        {/* Indicateur de filtres actifs */}
        {(query ||
          statusFilter ||
          champDeTrie !== "titre" ||
          OrdreDeTrie !== "asc") && (
          <div className="px-4 mb-4 text-sm text-gray-600">
            <div className="flex items-center gap-4">
              <span>
                {filteredRevenus.length} résultat(s) sur {allRevenus.length}
              </span>
              <div className="flex item-center gap-2">
                {query && (
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                    Recherche: "{query}"
                  </span>
                )}
                {statusFilter && (
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                    Rôle:{" "}
                    {statusOption.find((r) => r.value === statusFilter)?.label}
                  </span>
                )}
                {(champDeTrie !== "titre" || OrdreDeTrie !== "asc") && (
                  <span className="bg-purpose-100 text-purpose-800 px-2 py-1 rounded text-sm">
                    tri:{" "}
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

        {/* <i
          className="pi pi-filter cursor-pointer hover:bg-blue-100  hover:text-blue-500 p-2 rounded-lg"
          style={{ fontSize: "1.5rem" }}
        ></i> */}
      </div>

      <div className="bg-white rounded shadow overflow-auto">
        <table className="min-w-full divide-y">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left">Titre</th>
              <th className="px-4 py-2 text-left">Description</th>
              <th className="px-4 py-2 text-left">Montant</th>
              <th className="px-4 py-2 text-left">Mode de paiement</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedRevenu.map((revenu) => (
              <tr
                key={revenu._id}
                className="border-t hover:bg-gray-50 cursor-pointer"
                onClick={() => handleDetails(revenu)}
              >
                <td className="px-4 py-2">{revenu.titre}</td>
                <td className="px-4 py-2">{revenu.description || "-"}</td>
                <td className="px-4 py-2">{revenu.montant} FCFA</td>
                <td className="px-4 py-2">{revenu.mode_paiement}</td>
                <td className="px-4 py-2">
                  <div className="flex gap-2">
                    <Button
                      icon="pi pi-pencil"
                      className="p-button-text"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditing(revenu);
                        setFormVisible(true);
                      }}
                    />
                    <Button
                      icon="pi pi-trash"
                      className="p-button-text text-red-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(revenu._id);
                      }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {loading && <div className="p-4">Chargement...</div>}
      {allRevenus.length === 0 && !loading && (
        <div className="p-4 text-gray-500">Aucun revenu</div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalItems={filteredRevenus.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
      />

      <RevenuForm
        visible={formVisible}
        onHide={() => {
          setEditing(null);
          setFormVisible(false);
        }}
        onSubmit={editing ? onEdit : onCreate}
        initial={editing || undefined}
        title={editing ? "Modifier le revenu" : "Ajouter un revenu"}
      />

      <RevenuDetails
        visible={detailsVisible}
        onHide={handleCloseDetails}
        revenu={selectedRevenu}
      />
    </Layout>
  );
}
