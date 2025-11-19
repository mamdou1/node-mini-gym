import { useState, useEffect, useRef } from "react";
import Layout from "../../components/Layout";
import CotisationForm from "./CotisationForm";
import type { Cotisation, User, Status } from "../../interfaces";
import CotisationDetails from "./CotisationDetails";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import {
  getCotisations,
  createCotisation,
  payerCotisation,
} from "../../api/cotisations";
import { getUsers } from "../../api/users";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { confirmDialog } from "primereact/confirmdialog";
import { useAuth } from "../../context/AuthContext";
import { Badge } from "primereact/badge";
import Pagination from "../../components/Pagination";

export default function CotisationPage() {
  const [allCotisations, setAllCotisations] = useState<Cotisation[]>([]);
  const [allMembres, setAllMembres] = useState<User[]>([]);
  const [selectedCotisation, setSelectedCotisation] =
    useState<Cotisation | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState<Partial<Cotisation> | null>(null);
  const toast = useRef<Toast>(null);
  const { user } = useAuth();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Status | "">("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [champDeTrie, setChampDeTrie] = useState<keyof Cotisation>("status");
  const [OrdreDeTrie, setOrdreDeTrie] = useState<"asc" | "desc">("asc");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const affichage = async () => {
    setLoading(true);
    try {
      const [cotisationsData, membresData] = await Promise.all([
        getCotisations(),
        getUsers(),
      ]);
      setAllCotisations(cotisationsData);
      setAllMembres(
        membresData.filter(
          (m) => m.role === "MEMBRE" || m.role === "MEMBRE_AUTHORIZE"
        )
      );
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les cotisations",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    affichage();
  }, []);

  const onCreate = async (payload: Partial<Cotisation>) => {
    try {
      const saved = await createCotisation(payload);
      setAllCotisations((s) => [saved, ...s]);
      toast.current?.show({
        severity: "success",
        summary: "OK",
        detail: "Cotisation créée avec succès",
      });
    } catch (err: any) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: err?.response?.data?.message || "Erreur lors de la création",
      });
    }
  };

  const handlePayer = async (id: string, montant: number) => {
    try {
      const updated = await payerCotisation(id, montant);
      setAllCotisations((s) =>
        s.map((c) => (c._id === updated._id ? updated : c))
      );
      setDetailsVisible(false);
      toast.current?.show({
        severity: "success",
        summary: "OK",
        detail: "Paiement enregistré avec succès",
      });
    } catch (err: any) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: err?.response?.data?.message || "Erreur lors du paiement",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    return status === "PAYER" ? (
      <Badge value="Payé" severity="success" />
    ) : (
      <Badge value="Non payé" severity="warning" />
    );
  };

  // Fonction utilitaire pour obtenir le nom du membre
  const getMembreName = (cotisation: Cotisation) => {
    if (!cotisation.membre) {
      return "Membre non spécifier.";
    }

    if (typeof cotisation.membre === "string") {
      // Si c'est une string (ID), trouver le membre dans la liste

      const membre = allMembres.find((m) => m._id === cotisation.membre);
      return membre ? `${membre.prenom} ${membre.nom}` : "Membre inconnu";
    } else {
      // Si c'est un objet User
      return `${cotisation.membre.prenom} ${cotisation.membre.nom}`;
    }
  };

  // Options pour le filtre de rôle
  const statusOption = [
    { label: "Tous les status", value: "" },
    { label: "Payer", value: "PAYER" },
    { label: "Non payer", value: "NON_PAYER" },
  ];

  // Options pour le tri
  const trieOption = [
    { label: "Prénom (A-Z)", value: "prenom-asc" },
    { label: "Prénom (Z-A)", value: "prenom-desc" },
    { label: "Nom (A-Z)", value: "nom-asc" },
    { label: "NOM (Z-A)", value: "nom-desc" },
  ];

  const trierUsers = (users: Cotisation[]) => {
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

  const filteredCotisations = allCotisations.filter((c) => {
    // Filtre par recherche texte
    let membreNom = "";
    let membrePrenom = "";

    if (c.membre && typeof c.membre === "object") {
      membreNom = c.membre.nom ?? "";
      membrePrenom = c.membre.prenom ?? "";
    }

    const matchesSearch = [membreNom, membrePrenom, c.titre]
      .join("")
      .toLowerCase()
      .includes(query.toLowerCase());

    // Filtre par rôle
    const matchesRole = statusFilter === "" || c.status === statusFilter;

    return matchesSearch && matchesRole;
  });

  // Appliquer le trie aux utilisateur filtrés
  const trieEtFiltrerCotisations = trierUsers(filteredCotisations);

  // Pagination
  const paginatedCotisation = trieEtFiltrerCotisations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const clearFiters = () => {
    setQuery("");
    setStatusFilter("");
    setChampDeTrie("status");
    setOrdreDeTrie("asc");
  };

  // Obtenir l'icône de trie dans l'en têtes
  const getTrieIcon = (field: keyof Cotisation) => {
    if (champDeTrie !== field) return "pi pi-sort-alt";
    return OrdreDeTrie === "asc"
      ? "pi pi-sort-amount-up"
      : "pi pi-sort-amount-down";
  };

  // Fonction pour trier en cliquant sur les en-têtes
  const handleHeaderClick = (field: keyof Cotisation) => {
    if (champDeTrie === field) {
      // Inverser l'ordre si on clique sur le même champ
      setOrdreDeTrie(OrdreDeTrie === "asc" ? "asc" : "desc");
    } else {
      // Nouveau champ, ordre ascendant par défaut
      setChampDeTrie(field);
      setOrdreDeTrie("asc");
    }
  };

  const handleDetails = (cotisation: Cotisation) => {
    setDetailsVisible(true);
    setSelectedCotisation(cotisation);
  };

  const handleCloseDetails = () => {
    setDetailsVisible(false);
    setSelectedCotisation(null);
  };

  return (
    <Layout>
      <Toast ref={toast} />
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">Cotisation</h1>
          <p className="text-lg">
            Cette interface regroupe la liste de toute les cotisations de la
            salle
          </p>
        </div>
        <div className="flex items-center gap-2">
          {user?.role === "ADMIN" && (
            <Button
              className="bg-red-400 text-white h-10 w-50 p-4 rounded-2xl hover:bg-red-200 hover:text-red-700"
              label="Nouvelle cotisation"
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
            placeholder="Sélectionner un status"
            className="w-full h-10"
          />
        </div>
        {(query ||
          statusFilter ||
          champDeTrie !== "status" ||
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
          champDeTrie !== "status" ||
          OrdreDeTrie !== "asc") && (
          <div className="px-4 mb-4 text-sm text-gray-600">
            <div className="flex items-center gap-4">
              <span>
                {filteredCotisations.length} résultat(s) sur{" "}
                {allCotisations.length}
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
                {(champDeTrie !== "status" || OrdreDeTrie !== "asc") && (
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
              <th
                className="px-4 py-2 text-left cursor-pointer hover:bg-gray-200"
                onClick={() => handleHeaderClick("titre")}
              >
                <div className="flex items -center gap-1">
                  Titre
                  <i className={getTrieIcon("titre")} />
                </div>
              </th>
              <th
                className="px-4 py-2 text-left cursor-pointer hover:bg-gray-200"
                onClick={() => handleHeaderClick("titre")}
              >
                Membre
                <i className={getTrieIcon("membre")} />
              </th>
              <th className="px-4 py-2 text-left">Période</th>
              <th className="px-4 py-2 text-left">Montant</th>
              <th className="px-4 py-2 text-left">Statut</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedCotisation.map((cotisation) => (
              <tr
                key={cotisation._id}
                className="border-t hover:bg-gray-50 cursor-pointer"
                onClick={() => handleDetails(cotisation)}
              >
                <td className="px-4 py-2">{cotisation.titre} </td>
                <td className="px-4 py-2">{getMembreName(cotisation)} </td>

                <td className="px-4 py-2">
                  {new Date(cotisation.date_debut).toLocaleDateString("fr-FR")}{" "}
                  - {new Date(cotisation.date_fin).toLocaleDateString("fr-FR")}
                </td>
                <td className="px-4 py-2">{cotisation.montant} FCFA</td>
                <td className="px-4 py-2">
                  {getStatusBadge(cotisation.status)}
                </td>
                <td className="px-4 py-2">
                  <div className="flex gap-2">
                    {cotisation.status === "NON_PAYER" && (
                      <Button
                        icon="pi pi-money-bill"
                        className="p-button-text text-green-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePayer(cotisation._id, cotisation.montant);
                        }}
                        tooltip="Payer"
                      />
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {loading && <div className="p-4">Chargement...</div>}
      {allCotisations.length === 0 && !loading && (
        <div className="p-4 text-gray-500">Aucune cotisation</div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalItems={filteredCotisations.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
      />

      <CotisationForm
        visible={formVisible}
        onHide={() => {
          setEditing(null);
          setFormVisible(false);
        }}
        onSubmit={editing ? onCreate : onCreate}
        initial={editing || undefined}
        title={editing ? "Modifier la cotisation" : "Ajouter une cotisation"}
        membres={allMembres}
      />

      <CotisationDetails
        visible={detailsVisible}
        onHide={handleCloseDetails}
        cotisation={selectedCotisation}
        onPayer={handlePayer}
      />
    </Layout>
  );
}
