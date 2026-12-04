import type { Team, TeamStatus } from "@/lib/types";

export const clubs: Team[] = [
  { id: "kings", name: "Kathmandu Kings", captain: "Sujan Maharjan", country: "Nepal", status: "confirmed" },
  { id: "pulse", name: "Pokhara Pulse", captain: "Aayush Gurung", country: "Nepal", status: "confirmed" },
  { id: "legion", name: "Lalitpur Legion", captain: "Anisha KC", country: "Nepal", status: "confirmed" },
  { id: "blaze", name: "Butwal Blaze", captain: "Bikash Thapa", country: "Nepal", status: "confirmed" },
  { id: "wolves", name: "Biratnagar Wolves", captain: "Pratik Rai", country: "Nepal", status: "confirmed" },
  { id: "drift", name: "Dharan Drift", captain: "Nirajan Limbu", country: "Nepal", status: "confirmed" },
  { id: "chargers", name: "Chitwan Chargers", captain: "Sabin Adhikari", country: "Nepal", status: "confirmed" },
  { id: "nova", name: "Nepalgunj Nova", captain: "Rekha Yadav", country: "Nepal", status: "confirmed" },
  { id: "havoc", name: "Hetauda Havoc", captain: "Manish Shrestha", country: "Nepal", status: "confirmed" },
  { id: "royals", name: "Bhaktapur Royals", captain: "Kriti Dangol", country: "Nepal", status: "confirmed" },
  { id: "everest", name: "Everest Unit", captain: "Tashi Sherpa", country: "Nepal", status: "confirmed" },
  { id: "ace", name: "Annapurna Ace", captain: "Roshni Magar", country: "Nepal", status: "confirmed" },
  { id: "jets", name: "Janakpur Jets", captain: "Aman Sah", country: "Nepal", status: "confirmed" },
  { id: "forge", name: "Dhangadhi Forge", captain: "Dipesh Bhatta", country: "Nepal", status: "confirmed" },
  { id: "iron", name: "Ilam Iron", captain: "Pema Tamang", country: "Nepal", status: "confirmed" },
  { id: "peak", name: "Palpa Peak", captain: "Sneha Ghimire", country: "Nepal", status: "confirmed" },
  { id: "circuit", name: "Siliguri Circuit", captain: "Arjun Das", country: "India", status: "confirmed" },
  { id: "tempo", name: "Thimphu Tempo", captain: "Karma Dorji", country: "Bhutan", status: "confirmed" },
  { id: "protocol", name: "Pulchowk Protocol", captain: "Kiran Basnet", country: "Nepal", status: "confirmed" },
  { id: "riot", name: "Ring Road Riot", captain: "Alina Joshi", country: "Nepal", status: "confirmed" },
];

export function getClub(id: string) {
  return clubs.find((team) => team.id === id);
}

export function clubName(id: string) {
  return getClub(id)?.name ?? id;
}

export function lineup(ids: string[], status: Partial<Record<string, TeamStatus>> = {}) {
  return ids.map((id) => {
    const team = getClub(id);
    if (!team) {
      throw new Error(`Unknown team: ${id}`);
    }
    return status[id] ? { ...team, status: status[id] } : { ...team };
  });
}
