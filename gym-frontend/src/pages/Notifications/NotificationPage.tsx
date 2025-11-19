import { useState, useEffect, useRef } from "react";
import Layout from "../../components/Layout";
// import NotificationForm from "./NotificationForm";
import type { Notification, Type_Notification } from "../../interfaces";
import NotificationDetails from "./NotificationDetails";
import {
  getAllNotification,
  MarqueCommeLu,
  DeleteNotification,
} from "../../api/notification";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { confirmDialog } from "primereact/confirmdialog";
import { useAuth } from "../../context/AuthContext";
import { Badge } from "primereact/badge";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import Pagination from "../../components/Pagination";

export default function NotificationPage() {
  const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
  const [selectedNotification, setSelectedNotification] =
    useState<Notification | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState<Partial<Notification> | null>(null);
  const toast = useRef<Toast>(null);
  const { user } = useAuth();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Type_Notification | "">("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [champDeTrie, setChampDeTrie] =
    useState<keyof Notification>("type_notification");
  const [OrdreDeTrie, setOrdreDeTrie] = useState<"asc" | "desc">("asc");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const affichage = async () => {
    setLoading(true);
    try {
      const data = await getAllNotification();
      setAllNotifications(data);
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les notifications",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    affichage();
  }, []);

  const handleMarquerCommeLu = async (id: string) => {
    try {
      const updated = await MarqueCommeLu(id);
      setAllNotifications((prev) =>
        prev.map((notif) => (notif._id === updated._id ? updated : notif))
      );
      setDetailsVisible(false);
      toast.current?.show({
        severity: "success",
        summary: "OK",
        detail: "Notification marquée comme lue",
      });
    } catch (err: any) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: err?.response?.data?.message || "Erreur lors du marquage",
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
          await DeleteNotification(id);
          setAllNotifications((prev) =>
            prev.filter((notif) => notif._id !== id)
          );
          toast.current?.show({
            severity: "success",
            summary: "Supprimé",
            detail: "Notification supprimée",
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
      SYSTEME: "Système",
    };
    return types[type] || type;
  };

  // Options pour le filtre de rôle
  const statusOption = [
    { label: "Tous les modes de paiement", value: "" },
    { label: "Abonnement", value: "ABONNEMENT" },
    { label: "Inscription", value: "INSCRIPTION" },
    { label: "Cotisation", value: "COTISATION" },
    { label: "Dépense", value: "DEPENSE" },
    { label: "Revenus", value: "REVENU" },
  ];

  // Options pour le tri
  const trieOption = [
    { label: "Tritre (A-Z)", value: "titre-asc" },
    { label: "Tritre (Z-A)", value: "titre-desc" },
    { label: "Contenu (A-Z)", value: "contenu-asc" },
    { label: "Contenu (Z-A)", value: "contenu-desc" },
  ];

  const trierUsers = (depenses: Notification[]) => {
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

  const filteredNotifications = allNotifications.filter((n) => {
    // Filtre par recherche texte
    const matchesSearch = [n.titre, n.contenu]
      .join("")
      .toLowerCase()
      .includes(query.toLowerCase());

    // Filtre par rôle
    const matchesMode_paiement =
      statusFilter === "" || n.type_notification === statusFilter;

    return matchesSearch && matchesMode_paiement;
  });

  // Appliquer le trie aux utilisateur filtrés
  const trieEtFiltrerNotifications = trierUsers(filteredNotifications);

  // Pagination
  const paginatedNotification = trieEtFiltrerNotifications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const clearFiters = () => {
    setQuery("");
    setStatusFilter("");
    setChampDeTrie("type_notification");
    setOrdreDeTrie("asc");
  };

  // Obtenir l'icône de trie dans l'en têtes
  const getTrieIcon = (field: keyof Notification) => {
    if (champDeTrie !== field) return "pi pi-sort-alt";
    return OrdreDeTrie === "asc"
      ? "pi pi-sort-amount-up"
      : "pi pi-sort-amount-down";
  };

  // Fonction pour trier en cliquant sur les en-têtes
  const handleHeaderClick = (field: keyof Notification) => {
    if (champDeTrie === field) {
      // Inverser l'ordre si on clique sur le même champ
      setOrdreDeTrie(OrdreDeTrie === "asc" ? "asc" : "desc");
    } else {
      // Nouveau champ, ordre ascendant par défaut
      setChampDeTrie(field);
      setOrdreDeTrie("asc");
    }
  };

  const handleDetails = (notification: Notification) => {
    setDetailsVisible(true);
    setSelectedNotification(notification);
  };

  const handleCloseDetails = () => {
    setDetailsVisible(false);
    setSelectedNotification(null);
  };

  return (
    <Layout>
      <Toast ref={toast} />
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">Notification</h1>
          <p className="text-lg">
            Cette interface regroupe la liste de tout les notifications de la
            salle
          </p>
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
            placeholder="Type de notification"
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
                {filteredNotifications.length} résultat(s) sur{" "}
                {allNotifications.length}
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
              <th
                className="px-4 py-2 text-left cursor-pointer hover:bg-gray-200"
                onClick={() => handleHeaderClick("titre")}
              >
                <div className="flex items -center gap-1">
                  Titre
                  <i className={getTrieIcon("titre")} />
                </div>
              </th>
              <th className="px-4 py-2 text-left">Contenu</th>
              <th className="px-4 py-2 text-left">Type</th>
              <th className="px-4 py-2 text-left">Statut</th>
              <th className="px-4 py-2 text-left">Date d'envoi</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedNotification.map((notification) => (
              <tr
                key={notification._id}
                className="border-t hover:bg-gray-50 cursor-pointer"
                onClick={() => handleDetails(notification)}
              >
                <td className="px-4 py-2">{notification.titre}</td>
                <td className="px-4 py-2 w-64">{notification.contenu}</td>
                <td className="px-4 py-2">
                  {getTypeNotificationText(notification.type_notification)}
                </td>
                <td className="px-4 py-2">
                  {getStatusBadge(notification.estLu)}
                </td>
                <td className="px-4 py-2">
                  {new Date(notification.date_envoi).toLocaleDateString(
                    "fr-FR"
                  )}
                </td>
                <td className="px-4 py-2">
                  <div className="flex gap-2">
                    {!notification.estLu && (
                      <Button
                        icon="pi pi-check"
                        className="p-button-text text-green-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarquerCommeLu(notification._id);
                        }}
                        tooltip="Marquer comme lu"
                      />
                    )}
                    <Button
                      icon="pi pi-trash"
                      className="p-button-text text-red-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(notification._id);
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
      {allNotifications.length === 0 && !loading && (
        <div className="p-4 text-gray-500">Aucune notification</div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalItems={filteredNotifications.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
      />

      {/* <NotificationForm
        visible={formVisible}
        onHide={() => {
          setEditing(null);
          setFormVisible(false);
        }}
        onSubmit={() => {}} // À adapter selon vos besoins
        initial={editing || undefined}
        title={
          editing ? "Modifier la notification" : "Ajouter une notification"
        }
      /> */}

      <NotificationDetails
        visible={detailsVisible}
        onHide={handleCloseDetails}
        notification={selectedNotification}
        onMarquerCommeLu={handleMarquerCommeLu}
      />
    </Layout>
  );
}
