import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import { getTotalAbonnement } from "../../api/abonnements";
import { getTotalRevenus } from "../../api/revenus";
import { getTotalDepense } from "../../api/depense";
import { getTotalUsers } from "../../api/users";
import { BanknoteArrowDown, BicepsFlexed, Users, Wallet } from "lucide-react";

export default function Dashboard() {
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [totalAbonnements, setTotalAbonnements] = useState<number>(0);
  const [totalRevenus, setTotalRevenus] = useState<number>(0);
  const [totalDepenses, setTotalDepenses] = useState<number>(0);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const users = await getTotalUsers();
        setTotalUsers(users.totalMembres || 0);

        const abonnements = await getTotalAbonnement();
        setTotalAbonnements(abonnements.totalAbonnements || 0);

        const revenus = await getTotalRevenus();
        setTotalRevenus(revenus.totalRevenu || 0);

        const depenses = await getTotalDepense();
        setTotalDepenses(depenses.totalDepenses || 0);
      } catch (err) {
        console.error("❌ Erruer de récupération stats: ", err);
      }
    };
    fetchStats();
  }, []);

  return (
    <Layout>
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4 rounded-md">
        <div className="flex bg-white p-4 rounded shadow items-center">
          <Users className="bg-purple-600 text-white w-12 h-12 rounded-lg p-2 mr-2" />
          <div>
            <h3 className="text-lg font-semibold">Membres</h3>
            <p className="text-2xl text-purple-600">{totalUsers}</p>
          </div>
        </div>
        <div className="flex items-center bg-white p-4 rounded shadow">
          <BicepsFlexed className="bg-orange-600 text-white w-12 h-12 rounded-lg p-2 mr-2" />
          <div>
            <h3 className="text-lg font-semibold">Abonnements</h3>
            <p className="text-2xl text-orange-600">{totalAbonnements}</p>
          </div>
        </div>
        <div className="flex items-center bg-white p-4 rounded shadow">
          <BanknoteArrowDown className="bg-green-600 text-white w-12 h-12 rounded-lg p-2 mr-2" />
          <div>
            <h3 className="text-lg font-semibold">Revenus</h3>
            <p className="text-2xl text-green-600">{totalRevenus} FCFA</p>
          </div>
        </div>
        <div className="flex items-center bg-white p-4 rounded shadow">
          <Wallet className="bg-red-600 text-white w-12 h-12 rounded-lg p-2 mr-2" />
          <div>
            <h3 className="text-lg font-semibold">Dépenses</h3>
            <p className="text-2xl text-red-600">{totalDepenses} FCFA</p>
          </div>
        </div>
      </section>

      <section className="mt-6">
        <div className="bg-white p-4 rounded shadow">
          Ici le contenu du dashboard (graphs, tables...)
        </div>
      </section>
    </Layout>
  );
}
