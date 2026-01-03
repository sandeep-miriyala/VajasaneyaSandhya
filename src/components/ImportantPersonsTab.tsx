import { Card, CardContent, Typography, Avatar } from "@mui/material";

type Person = {
  id: string;
  name: string;
  title?: string;
  image: string;
};

const PERSONS: Person[] = [
  {
    id: "veeraraghava-sastry",
    name: "శ్రీకారం వీర రాఘవ శాస్త్రి గారు",
    title: "సూర్యోపాసకులు",
    image: "/icons/Srikara.jpeg",
  },
];

const ImportantPersonsTab = () => {
  return (
    <div className="bg-slate-50 p-6 rounded-xl shadow">
      <Typography
        variant="h5"
        textAlign="center"
        color="primary"
        fontWeight={700}
        mb={4}
      >
        ముఖ్యమైన మహానుభావులు
      </Typography>

      {/* ✅ Tailwind Grid – NO MUI GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {PERSONS.map((person) => (
          <Card key={person.id} elevation={2}>
            <CardContent className="flex gap-4 items-center">
              <Avatar
                src={person.image}
                alt={person.name}
                sx={{ width: 56, height: 56 }}
              />
              <div>
                <Typography fontWeight={600}>
                  {person.name}
                </Typography>
                {person.title && (
                  <Typography variant="body2" color="text.secondary">
                    {person.title}
                  </Typography>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Typography
        variant="caption"
        display="block"
        textAlign="center"
        mt={4}
        color="text.secondary"
      >
        (టెస్టింగ్ వెర్షన్ – మరిన్ని మహానుభావులు త్వరలో చేర్చబడతారు)
      </Typography>
    </div>
  );
};

export default ImportantPersonsTab;
