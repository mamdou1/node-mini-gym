import { useState, useEffect, useRef } from "react";
import Layout from "../../components/Layout";
import AbonnementForm from "./AbonnementForm";
import AbonnementRenewForm from "./AbonnementRenewForm";
import AbonnementDetails from "./AbonnementDetails";
import { CreateAbonnementPayload, Abonnement } from "../../interfaces";
import { useAuth } from "../../context/AuthContext";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import {
  getAllAbonnement,
  createAbonnement,
  renewAbonnement,
  pauseAbonnement,
  reprendreAbonnement,
  deleteAbonnement,
} from "../../api/abonnements";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { confirmDialog } from "primereact/confirmdialog";
import { Status_abonnement } from "../../interfaces";
import type { User } from "../../interfaces";
import Pagination from "../../components/Pagination";

export default function AbonnementPage() {
  const [allAbonnement, setAllAbonnement] = useState<Abonnement[]>([]);
  const [seletedAbonnement, setSelectedAbonnement] =
    useState<Abonnement | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [renewFormVisible, setRenewFormVisivle] = useState(false);
  const [loading, setLoading] = useState(false);

  const toast = useRef<Toast>(null);
  const { user } = useAuth();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Status_abonnement | "">("");
  //const [filterVisible, setFilterVisible] = useState(false);
  const [champDeTrie, setChampDeTrie] =
    useState<keyof Abonnement>("status_abonnement");
  const [OrdreDeTrie, setOrdreDeTrie] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const affichage = async () => {
    setLoading(true);
    try {
      const data = await getAllAbonnement();
      setAllAbonnement(data);
    } catch {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de récupérer les abonnements",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    affichage();
  }, []);
  /*
  const getById = async (id: string) => {
    try {
      const abonnement = await getAbonnementById(id);
      setSelectedAbonnement(abonnement);
      setRenewFormVisivle(true);
    } catch (err: any) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de consulter les details de t'abonnement",
      });
    }
  };
*/
  const onCreate = async (payload: CreateAbonnementPayload) => {
    try {
      const res = await createAbonnement(payload);
      const saved = res.abonnement;
      setAllAbonnement((s) => [
        { ...saved, _id: saved._id || crypto.randomUUID() },
        ...s,
      ]);
      setFormVisible(false);
      toast.current?.show({
        severity: "success",
        summary: "OK",
        detail: "Abonnement souscrite avec succès",
      });
    } catch (err: any) {
      console.error("Erreur création: ", err);

      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail:
          err?.response?.date?.message ||
          "Impossible d' ajouter cet abonnement",
      });
    }
  };

  const onRenew = async (payload: Partial<Abonnement>) => {
    if (!seletedAbonnement?._id) return;
    try {
      const update = await renewAbonnement(seletedAbonnement._id, payload);
      setAllAbonnement((s) =>
        s.map((g) => (g._id === update._id ? update : g))
      );
      toast.current?.show({
        severity: "success",
        summary: "OK",
        detail: "Abonnement renouvellé avec succès",
      });
      setSelectedAbonnement(null);
    } catch (err: any) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de renouvellé l'abonnement",
      });
    }
  };

  // const getById = async(id:string)=>{

  // }

  const handleDelete = async (id: string) => {
    confirmDialog({
      header: "Confirmation",
      message: "Confirmation de la suppression ?",
      icon: "pi pi-exclamation-triangle",

      accept: async () => {
        try {
          await deleteAbonnement(id);
          setAllAbonnement((s) => s.filter((g) => g._id !== id));
          toast.current?.show({
            severity: "success",
            summary: "Supprimé",
            detail: "Abonnement supprimé",
          });
        } catch (err: any) {
          toast.current?.show({
            severity: "error",
            summary: "Erreur",
            detail:
              err?.response?.date?.message ||
              "Impossible de supprimé cet abonnement",
          });
        }
      },
    });
  };

  // Options pour le filtre de rôle
  const statusOption = [
    { label: "Tous les status", value: "" },
    { label: "Actif", value: "EN_COURS" },
    { label: "Expire bientôt", value: "BIENTOT_EXPIRER" },
    { label: "Expiré", value: "EXPIRE" },
    { label: "Resilié", value: "RESILIER" },
    { label: "Pause", value: "PAUSE" },
  ];

  // Options pour le tri
  const trieOption = [
    { label: "Prénom (A-Z)", value: "prenom-asc" },
    { label: "Prénom (Z-A)", value: "prenom-desc" },
    { label: "Nom (A-Z)", value: "nom-asc" },
    { label: "NOM (Z-A)", value: "nom-desc" },
  ];

  const trierUsers = (users: Abonnement[]) => {
    return [...users].sort((a, b) => {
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

  const filteredAbonnements = allAbonnement.filter((a) => {
    // Filtre par recherche texte
    const matchesSearch = [
      a.membre.nom,
      a.membre.prenom,
      a.membre.adresse,
      a.membre.telephone,
      a.date_debut,
      a.date_fin,
    ]
      .join("")
      .toLowerCase()
      .includes(query.toLowerCase());

    // Filtre par rôle
    const matchesRole =
      statusFilter === "" || a.status_abonnement === statusFilter;

    return matchesSearch && matchesRole;
  });

  // Appliquer le trie aux utilisateur filtrés
  const trieEtFiltrerAbonnements = trierUsers(filteredAbonnements);

  // Pagination
  const paginatedAbonnement = trieEtFiltrerAbonnements.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const clearFiters = () => {
    setQuery("");
    setStatusFilter("");
    setChampDeTrie("status_abonnement");
    setOrdreDeTrie("asc");
  };

  // Obtenir l'icône de trie dans l'en têtes
  const getTrieIcon = (field: keyof User) => {
    if (champDeTrie !== field) return "pi pi-sort-alt";
    return OrdreDeTrie === "asc"
      ? "pi pi-sort-amount-up"
      : "pi pi-sort-amount-down";
  };

  // Fonction pour trier en cliquant sur les en-têtes
  const handleHeaderClick = (field: keyof Abonnement) => {
    if (champDeTrie === field) {
      // Inverser l'ordre si on clique sur le même champ
      setOrdreDeTrie(OrdreDeTrie === "asc" ? "asc" : "desc");
    } else {
      // Nouveau champ, ordre ascendant par défaut
      setChampDeTrie(field);
      setOrdreDeTrie("asc");
    }
  };

  const handleRenewClick = (abonnement: Abonnement) => {
    setRenewFormVisivle(true);
    setSelectedAbonnement(abonnement);
  };

  const handleRowClick = (abonnement: Abonnement) => {
    setDetailVisible(true);
    setSelectedAbonnement(abonnement);
  };

  const handleCloseDetails = () => {
    setDetailVisible(false);
    setSelectedAbonnement(null);
  };

  return (
    <Layout>
      <Toast ref={toast} />
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">Abonnement</h1>
          <p className="text-lg">
            Cette interface regroupe la liste de tout les abonnés de la salle
          </p>
        </div>
        <div>
          {user?.role === "ADMIN" && (
            <Button
              className="bg-red-400 text-white h-10 w-50 p-4 rounded-2xl hover:bg-red-200 hover:text-red-700"
              label="Nouvelle abonnement"
              icon="pi pi-plus"
              onClick={() => {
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
          placeholder="Rechercher par nom et prénom..."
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
            placeholder="Sélectionner un status"
            className="w-full h-10"
          />
        </div>
        {(query ||
          statusFilter ||
          champDeTrie !== "status_abonnement" ||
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
          champDeTrie !== "status_abonnement" ||
          OrdreDeTrie !== "asc") && (
          <div className="px-4 mb-4 text-sm text-gray-600">
            <div className="flex items-center gap-4">
              <span>
                {filteredAbonnements.length} résultat(s) sur{" "}
                {allAbonnement.length}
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
                    {statusOption.find((s) => s.value === statusFilter)?.label}
                  </span>
                )}
                {(champDeTrie !== "status_abonnement" ||
                  OrdreDeTrie !== "asc") && (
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

      <div className="bg-white rounder shadow overflow-auto">
        <table className="min-w-full divide-y">
          <thead className="bg-gray-100">
            <tr>
              <th
                className="px-4 py-2 text-left cursor-pointer hover:bg-gray-200"
                onClick={() => handleHeaderClick("status_abonnement")}
              >
                <div className="flex items -center gap-1">
                  Nom complète
                  <i className={getTrieIcon("prenom")} />
                </div>
              </th>
              <th className="px-4 py-2 text-left">Prix</th>
              <th className="px-4 py-2 text-left">Date début</th>
              <th className="px-4 py-2 text-left">Date fin</th>
              <th className="px-4 py-2 text-left">Statut</th>
              <th className="px-4 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedAbonnement.map((a) => (
              <tr
                key={a._id}
                className="border-t cursor-pointer hover:bg-gray-50"
                onClick={() => {
                  handleRowClick(a);
                }}
              >
                <td className="px-4 py-2">
                  {a.membre && typeof a.membre === "object"
                    ? `${a.membre.prenom} ${a.membre.nom}`
                    : "Membre non disponible"}
                </td>
                <td className="px-4 py-2">{a.prix_abonnement}</td>
                <td className="px-4 py-2">
                  {a.date_debut
                    ? new Date(a.date_debut).toLocaleDateString("fr-Fr")
                    : "Non disponible"}
                </td>
                <td className="px-4 py-2">
                  {a.date_fin
                    ? new Date(a.date_fin).toLocaleDateString("fr-Fr")
                    : "Non disponible"}
                </td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded text-sx ${
                      a.status_abonnement === "EN_COURS"
                        ? "bg-green-100 text-green-800"
                        : a.status_abonnement === "BIENTOT_EXPIRER"
                        ? "bg-yellow-100 text-yellow-800"
                        : a.status_abonnement === "EXPIRE"
                        ? "bg-red-100 text-red-800"
                        : a.status_abonnement === "RESILIER"
                        ? "bg-gray-100 text-gray-800"
                        : a.status_abonnement === "PAUSE"
                        ? "bg-blue-100 text-blue-800"
                        : ""
                    }`}
                  >
                    {a.status_abonnement}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <Button
                      icon="pi pi-plus"
                      className="p-button-text"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRenewClick(a);
                      }}
                    />
                    <Button
                      icon="pi pi-trash"
                      className="p-button-text text-red-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(a._id);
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
      {allAbonnement.length === 0 && !loading && (
        <div className="p-4 text-gray-500">Aucun abonnement</div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalItems={filteredAbonnements.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
      />

      <AbonnementForm
        visible={formVisible}
        onHide={() => setFormVisible(false)}
        onSubmit={onCreate}
        initial={{}}
        title="Abonnement ajouter"
      />

      <AbonnementRenewForm
        visible={renewFormVisible}
        onHide={() => {
          setRenewFormVisivle(false);
          setSelectedAbonnement(null);
        }}
        onSubmit={onRenew}
        initial={seletedAbonnement || {}}
        title={`Abonnemrnt renouvellé - ${seletedAbonnement?.membre.prenom} ${seletedAbonnement?.membre.nom}`}
      />

      <AbonnementDetails
        visible={detailVisible}
        onHide={handleCloseDetails}
        abonnement={seletedAbonnement}
      />
    </Layout>
  );
}
