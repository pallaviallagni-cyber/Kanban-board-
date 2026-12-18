
export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
}

export const teamMembers: TeamMember[] = [
  {
    id: "1",
    name: "Pallavi",
    email: "pallavi@example.com",
    role: "Developer",
  },
  {
    id: "2",
    name: "sai",
    email: "sai@example.com",
    role: "Designer",
  },
  {
    id: "3",
    name: "Priya",
    email: "Priya@example.com",
    role: "Tester",
  },
];
