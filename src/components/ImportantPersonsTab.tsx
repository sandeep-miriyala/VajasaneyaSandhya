import { Card, CardContent, Typography, Avatar } from "@mui/material";
import Grid from "@mui/material/Grid";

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
  // 👉 ఇక్కడ 100+ మందిని add చేయవచ్చు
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

      <Grid container spacing={2}>
        {PERSONS.map((person) => (
          <Grid item xs={12} sm={6} md={4} key={person.id}>
            <Card elevation={2}>
              <CardContent
                sx={{ display: "flex", gap: 2, alignItems: "center" }}
              >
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
          </Grid>
        ))}
      </Grid>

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
