import React, { useEffect, useState } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import type { User } from "../../interfaces";
import { Dropdown } from "primereact/dropdown";
import { Role, Genre } from "../../interfaces";

type Props = {
  visible: boolean;
  onHide: () => void;
  onSubmit: (data: Partial<User>, photoFile?: File) => Promise<void>;
  initial?: Partial<User>;
  title?: string;
};

const roleOptions: Role[] = ["ADMIN", "MEMBRE", "MEMBRE_AUTHORIZE"];
const genreOptions: Genre[] = ["HOMME", "FEMME"];

export default function UserForm({
  visible,
  onHide,
  onSubmit,
  initial = {},
  title = "Créer une salle",
}: Props) {
  const [nom, setNom] = useState(initial.nom || "");
  const [prenom, setPrenom] = useState(initial.prenom);
  const [frais_inscription, setFrais_inscription] = useState(
    initial.frais_inscription || 1
  );
  const [adresse, setAdresse] = useState(initial.adresse || "");
  const [email, setEmail] = useState(initial.email || "");
  const [telephone, setTelephone] = useState(initial.telephone || "");
  const [genre, setGenre] = useState(initial.genre || "HOMME");
  const [role, setRole] = useState(initial.role || "MEMBRE");
  const [loading, setLoading] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null); // ✅ ajout photo

  useEffect(() => {
    if (visible) {
      setNom(initial.nom || "");
      setPrenom(initial.prenom || "");
      setFrais_inscription(initial.frais_inscription || 1);
      setAdresse(initial.adresse || "");
      setEmail(initial.email || "");
      setTelephone(initial.telephone || "");
      setRole(initial.role || "MEMBRE");
      setGenre(initial.genre || "HOMME");
      setPhotoFile(null);
    }
  }, [visible]);

  const handle = async () => {
    setLoading(true);
    try {
      await onSubmit(
        {
          nom,
          prenom,
          frais_inscription,
          adresse,
          email,
          telephone,
          role,
          genre,
        },
        photoFile || undefined // ✅ envoie photo si présente
      );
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
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">Prénom</label>
            <p className="text-red-600">*</p>
          </div>
          <InputText
            value={prenom}
            onChange={(e) => setPrenom((e.target as HTMLInputElement).value)}
            className=" border-red-300 w-full h-10 border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            placeholder="Entré le prénom"
            required
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">Nom</label>
            <p className="text-red-600">*</p>
          </div>
          <InputText
            value={nom}
            onChange={(e) => setNom((e.target as HTMLInputElement).value)}
            className=" border-red-300 w-full h-10 border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            placeholder="Entré le nom"
            required
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">Email</label>
            <p className="text-red-600">*</p>
          </div>{" "}
          <InputText
            value={email}
            onChange={(e) => setEmail((e.target as HTMLInputElement).value)}
            className=" border-red-300 w-full h-10 border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            placeholder="Entré l' email"
            required
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">Téléphone</label>
            <p className="text-red-600">*</p>
          </div>
          <InputText
            value={telephone}
            onChange={(e) => setTelephone((e.target as HTMLInputElement).value)}
            className=" border-red-300 w-full h-10 border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            placeholder="Entré le téléphone"
            required
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">
              Frais d'inscription
            </label>
            <p className="text-red-600">*</p>
          </div>
          <input
            type="number"
            name="frais_inscription"
            value={frais_inscription}
            onChange={(e) =>
              setFrais_inscription(Number((e.target as HTMLInputElement).value))
            }
            className=" border-red-300 w-full h-10 border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4  rounded-md"
            placeholder="Entré le numéro le téléphone"
            required
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">Adresse</label>
            <p className="text-red-600">*</p>
          </div>
          <InputText
            value={adresse}
            onChange={(e) => setAdresse((e.target as HTMLInputElement).value)}
            className=" border-red-300 w-full h-10 border-2 p-2 mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            placeholder="Entré l' adresse"
            required
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">Rôle</label>
            <p className="text-red-600">*</p>
          </div>
          <Dropdown
            value={role}
            options={roleOptions}
            onChange={(e) => setRole(e.value)}
            className=" border-red-300 w-full  border-2  mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            placeholder="Sélectionner un rôle"
          />
        </div>
        <div>
          <div className="flex">
            <label className="block text-ms mb-1 font-bold">Genre</label>
            <p className="text-red-600">*</p>
          </div>
          <Dropdown
            value={genre}
            options={genreOptions}
            onChange={(e) => setGenre(e.value)}
            className=" border-red-300 w-full  border-2  mx-2 focus:border-red-200 focus:ring-0 focus:border-4 "
            placeholder="Sélectionner un genre"
          />
        </div>
        <div>
          <label className="block text-ms mb-1 font-bold">
            Photo de profil
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
            className="border-red-300 w-full h-10 border-2 p-2 mx-2 rounded-md"
          />
        </div>
        <div className="flex  gap-2 pt-2">
          <Button
            label="Annuler"
            onClick={onHide}
            className="p-button-text text-gray-800 ml-10 bg-gray-300 text-lg w-36 h-10 hover:bg-gray-400"
          />
          <Button
            label={loading ? "Création..." : "Enregistrer"}
            onClick={handle}
            disabled={loading}
            className="ml-10  text-red-800 bg-red-200 text-lg w-36 h-10 hover:bg-red-300"
          />
        </div>
      </div>
    </Dialog>
  );
}
