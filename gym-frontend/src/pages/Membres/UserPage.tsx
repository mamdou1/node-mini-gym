import { useState, useEffect, useRef } from "react";
import Layout from "../../components/Layout";
import UserForm from "./UsersForm";
import type { User } from "../../interfaces";
import UserDetails from "./UserDetails";
import { getUsers, createUser, updateUser, deleteUser } from "../../api/users";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { confirmDialog } from "primereact/confirmdialog";
import { useAuth } from "../../context/AuthContext";
import "primeicons/primeicons.css";
import { Role } from "../../interfaces";
import { Dropdown } from "primereact/dropdown";
import Pagination from "../../components/Pagination";

export default function UserPage() {
  const [allUser, setAllUser] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailsUser, setDetailsUser] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState<Partial<User> | null>(null);
  const toast = useRef<Toast>(null);
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "">("");
  // const [filterVisible, setFilterVisible] = useState(false);
  const [champDeTrie, setChampDeTrie] = useState<keyof User>("prenom");
  const [OrdreDeTrie, setOrdreDeTrie] = useState<"asc" | "desc">("asc");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const affichage = async () => {
    setLoading(true);
    try {
      const data = await getUsers();
      setAllUser(data);
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les Membre",
      });
    } finally {
      setLoading(false);
    }
  };

  /*

  const getById = async (id: string) => {
    setLoading(true);
    try {
      const data = await getGetUserById(id);
      setAllUser(data);
    } catch (err: any) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail:
          "Erreur lors de la recupération des informations du membre.",
      });
    }
  };

  */

  useEffect(() => {
    affichage();
  }, []);

  const onCreate = async (payload: Partial<User>, photoFile?: File) => {
    try {
      const saved = await createUser(payload, photoFile); // ✅ envoie photo
      setAllUser((s) => [saved, ...s]);
      toast.current?.show({
        severity: "success",
        summary: "OK",
        detail: "Utilisateur créé avec succès",
      });
    } catch (err: any) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: err?.response?.data?.message || "Erreur lors de la création",
      });
    }
  };

  const onEdit = async (payload: Partial<User>, photoFile?: File) => {
    if (!editing || !editing._id) return;

    try {
      const update = await updateUser(payload, editing._id, photoFile); // ✅ envoie photo
      setAllUser((s) => s.map((g) => (g._id === update._id ? update : g)));
      toast.current?.show({
        severity: "success",
        summary: "OK",
        detail: "Utilisateur mis à jour avec succès.",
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
          await deleteUser(id);
          setAllUser((s) => s.filter((g) => g._id !== id));
          toast.current?.show({
            severity: "success",
            summary: "Supprimé",
            detail: "Membre supprimé",
          });
        } catch (err: any) {
          toast.current?.show({
            severity: "error",
            summary: "Erreur",
            detail: err?.response?.data?.message || "Impossible de supprimé",
          });
        }
      },
    });
  };

  // Options pour le filtre de rôle
  const roleOption = [
    { label: "Tous les rôles", value: "" },
    { label: "Administrateur", value: "ADMIN" },
    { label: "Membre", value: "MEMBRE" },
    { label: "Membre Authorisé", value: "MEMBRE_AUTHORIZE" },
  ];

  // Options pour le tri
  const trieOption = [
    { label: "Prénom (A-Z)", value: "prenom-asc" },
    { label: "Prénom (Z-A)", value: "prenom-desc" },
    { label: "Nom (A-Z)", value: "nom-asc" },
    { label: "NOM (Z-A)", value: "nom-desc" },
    { label: "Adresse (A-Z)", value: "adresse-asc" },
    { label: "Adresse (Z-A)", value: "adresse-desc" },
    { label: "Téléphone", value: "telephone-asc" },
  ];

  const trierUsers = (users: User[]) => {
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

  const filteredUsers = allUser.filter((u) => {
    // Filtre par recherche texte
    const matchesSearch = [u.nom, u.prenom, u.adresse, u.telephone]
      .join("")
      .toLowerCase()
      .includes(query.toLowerCase());

    // Filtre par rôle
    const matchesRole = roleFilter === "" || u.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  // Appliquer le trie aux utilisateur filtrés
  const trieEtFiltrerUsers = trierUsers(filteredUsers);

  // Pagination
  const paginatedUser = trieEtFiltrerUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDetails = (user: User) => {
    setDetailsUser(true);
    setSelectedUser(user);
  };

  const handleCloseDetails = () => {
    setDetailsUser(false);
    setSelectedUser(null);
  };

  const clearFiters = () => {
    setQuery("");
    setRoleFilter("");
    setChampDeTrie("prenom");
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
  const handleHeaderClick = (field: keyof User) => {
    if (champDeTrie === field) {
      // Inverser l'ordre si on clique sur le même champ
      setOrdreDeTrie(OrdreDeTrie === "asc" ? "asc" : "desc");
    } else {
      // Nouveau champ, ordre ascendant par défaut
      setChampDeTrie(field);
      setOrdreDeTrie("asc");
    }
  };

  // const toggleFilterVisible = () => {
  //   setFilterVisible(!filterVisible);
  // };

  return (
    <Layout>
      <Toast ref={toast} />
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">Membre</h1>
          <p className="text-lg">
            Cette interface regroupe la liste de tout les membre de la salle
          </p>
        </div>
        <div className="flex items-center gap-2">
          {user?.role === "ADMIN" && (
            <Button
              className="bg-red-400 text-white h-10 w-50 p-4 rounded-2xl hover:bg-red-200 hover:text-red-700"
              label="Nouveau membre"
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
          placeholder="Rechercher par nom, prénom, téléphone, adresse..."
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
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.value)}
            options={roleOption}
            optionLabel="label"
            placeholder="Sélectionner un rôle"
            className="w-full h-10"
          />
        </div>
        {(query ||
          roleFilter ||
          champDeTrie !== "prenom" ||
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
          roleFilter ||
          champDeTrie !== "prenom" ||
          OrdreDeTrie !== "asc") && (
          <div className="px-4 mb-4 text-sm text-gray-600">
            <div className="flex items-center gap-4">
              <span>
                {filteredUsers.length} résultat(s) sur {allUser.length}
              </span>
              <div className="flex item-center gap-2">
                {query && (
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                    Recherche: "{query}"
                  </span>
                )}
                {roleFilter && (
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                    Rôle:{" "}
                    {roleOption.find((r) => r.value === roleFilter)?.label}
                  </span>
                )}
                {(champDeTrie !== "prenom" || OrdreDeTrie !== "asc") && (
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
              <th className="px-4 py-2 text-left">Profil</th>
              <th
                className="px-4 py-2 text-left cursor-pointer hover:bg-gray-200"
                onClick={() => handleHeaderClick("prenom")}
              >
                <div className="flex items -center gap-1">
                  Prénom
                  <i className={getTrieIcon("prenom")} />
                </div>
              </th>
              <th
                className="px-4 py-2 text-left cursor-pointer hover:bg-gray-200"
                onClick={() => handleHeaderClick("nom")}
              >
                <div className="flex items -center gap-1">
                  Nom
                  <i className={getTrieIcon("nom")} />
                </div>
              </th>
              <th
                className="px-4 py-2 text-left cursor-pointer hover:bg-gray-200"
                onClick={() => handleHeaderClick("adresse")}
              >
                <div className="flex items -center gap-1">
                  Adresse
                  <i className={getTrieIcon("adresse")} />
                </div>
              </th>
              <th className="px-4 py-2 text-left">Téléphone</th>
              <th className="px-4 py-2 text-left cursor-pointer hover:bg-gray-200">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedUser.map((u) => (
              <tr
                key={u._id}
                className="border-t cursor-pointer hover:bg-gray-100"
                onClick={() => handleDetails(u)}
              >
                <td className="px-4 py-2">
                  {u.photoProfil ? (
                    <img
                      src={`http://localhost:5000/uploads/profiles/${u.photoProfil}`}
                      alt={`${u.prenom} ${u.nom}`}
                      className="w-12 h-12 rounded-full object-cover border"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                      <i className="pi pi-user" /> {/* ✅ icône par défaut */}
                    </div>
                  )}
                </td>
                <td className="px-4 py-2">{u.prenom}</td>
                <td className="px-4 py-2">{u.nom}</td>
                <td className="px-4 py-2">{u.adresse}</td>
                <td className="px-4 py-2">{u.telephone}</td>
                <td className="px-4 py-2">
                  <div className="flex glap-2">
                    <Button
                      icon="pi pi-pencil"
                      className="p-button-text"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditing(u);
                        setFormVisible(true);
                      }}
                    />
                    <Button
                      icon="pi pi-trash"
                      className="p-button-text text-red-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(u._id);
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
      {allUser.length === 0 && !loading && (
        <div className="p-4 text-gray-500">Aucun membre</div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalItems={filteredUsers.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
      />

      <UserForm
        visible={formVisible}
        onHide={() => {
          setEditing(null);
          setFormVisible(false);
        }}
        onSubmit={editing ? onEdit : onCreate} // ✅ accepte payload + photo
        initial={editing || undefined}
        title={editing ? "Modifier le membre" : "Ajouter un membre"}
      />

      <UserDetails
        visible={detailsUser}
        onHide={handleCloseDetails}
        user={selectedUser}
      />
    </Layout>
  );
}
