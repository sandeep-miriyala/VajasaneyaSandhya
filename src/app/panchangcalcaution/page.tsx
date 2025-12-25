"use client";

import React from "react";
import {
  Box,
  Typography,
  Paper,
  Divider,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Container,
  Grid,
  Card,
  CardContent,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Link from "next/link";

const PanchangExplanationPage = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Header */}
      <Paper elevation={3} sx={{ p: 4, mb: 6, textAlign: "center", position: "relative" }}>
        <Link href="/panchang" style={{ position: "absolute", left: 16, top: 16 }}>
          <ArrowBackIcon color="primary" />
        </Link>
        
        <Typography variant="h3" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
          📚 పంచాంగం ఎలా పని చేస్తుంది
        </Typography>
        <Typography variant="h5" color="text.secondary" sx={{ mb: 2 }}>
          సాధారణ ఫార్ములాతో సమీక్ష
        </Typography>
        <Chip 
          label="లహిరి అయనాంశం | తెలుగు పంచాంగం" 
          color="primary" 
          size="large" 
          sx={{ fontSize: "1.1rem" }}
        />
      </Paper>

      <Grid container spacing={4}>
        {/* Intro Section */}
        <Grid item xs={12}>
          <Paper sx={{ p: 4 }}>
            <Typography variant="body1" paragraph fontSize="1.2rem" lineHeight={1.8}>
              పంచాంగం అనేది హిందూ పండుగల, సాధనల, మరియు ముహూర్తాల కోసం ఉపయోగించే 
              క్యాలెండర్. ఇది కొన్ని ముఖ్యమైన అంశాలను సూచిస్తుంది: 
              <strong>తిథి, నక్షత్రం, యోగం, కరణం, పక్షం</strong> మరియు 
              <strong>ఆయనంశం</strong>.
            </Typography>
            <Typography variant="body1" fontSize="1.2rem" lineHeight={1.8}>
              ఈ అంశాలు ఆధారంగా రోజువారీ జ్యోతిష్యం రూపొందించబడుతుంది.
            </Typography>
          </Paper>
        </Grid>

        {/* Formulas Section */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 4 }}>
            <Typography variant="h4" fontWeight="bold" mb={4} gutterBottom>
              🔢 పంచాంగం కేటాయింపులు
            </Typography>
            
            <Stack spacing={4}>
              {/* Tithi */}
              <Card elevation={2}>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    1. తిథి (Tithi)
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mb={2}>
                    తిథి, సూర్యుడు మరియు చంద్రుడి మధ్య కోణంపై ఆధారపడి ఉంటుంది. 
                    ఇది 12 డిగ్రీల పరిధిలో మారుతుంది.
                  </Typography>
                  <Box sx={{ 
                    backgroundColor: "#f5f5f5", 
                    p: 2, 
                    borderRadius: 2,
                    fontFamily: "monospace",
                    fontSize: "1.1rem"
                  }}>
                    Tithi = (చంద్రుడి లాంగిట్యూడ్ - సూర్యుడి లాంగిట్యూడ్) / 12°
                  </Box>
                </CardContent>
              </Card>

              {/* Nakshatra */}
              <Card elevation={2}>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    2. నక్షత్రం (Nakshatra)
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mb={2}>
                    మొత్తం 27 నక్షత్రాలు ఉన్నాయి.
                  </Typography>
                  <Box sx={{ 
                    backgroundColor: "#f5f5f5", 
                    p: 2, 
                    borderRadius: 2,
                    fontFamily: "monospace",
                    fontSize: "1.1rem"
                  }}>
                    Nakshatra = (చంద్రుడి లాంగిట్యూడ్) / 13.33°
                  </Box>
                  <Typography variant="body2" mt={1}>
                    <strong>ఉదా:</strong> చంద్రుడి లాంగిట్యూడ్ 45° → 45/13.33 = 3.375 → 
                    <Chip label="రోహిణి" color="success" size="small" />
                  </Typography>
                </CardContent>
              </Card>

              {/* Karana & Yoga */}
              <Card elevation={2}>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    3. కరణం & 4. యోగం
                  </Typography>
                  <Grid container spacing={2} mb={2}>
                    <Grid item xs={6}>
                      <Box sx={{ 
                        backgroundColor: "#e3f2fd", 
                        p: 2, 
                        borderRadius: 2,
                        fontFamily: "monospace"
                      }}>
                        Karana = (చంద్ర - సూర్య) / 6°
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ 
                        backgroundColor: "#f3e5f5", 
                        p: 2, 
                        borderRadius: 2,
                        fontFamily: "monospace"
                      }}>
                        Yoga = (చంద్ర + సూర్య) / 13.33°
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* Paksha */}
              <Card elevation={2}>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    5. పక్షం (Paksha)
                  </Typography>
                  <Stack direction="row" spacing={2}>
                    <Chip label="1-15: శుక్ల పక్షం" color="success" size="medium" />
                    <Chip label="16-30: కృష్ణ పక్షం" color="warning" size="medium" />
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Paper>
        </Grid>

        {/* Examples Section */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 4 }}>
            <Typography variant="h4" fontWeight="bold" mb={4} gutterBottom>
              📊 ఉదాహరణలు (2026)
            </Typography>
            
            <TableContainer sx={{ maxHeight: 400 }}>
              <Table stickyHeader size="small">
                <TableBody>
                  <TableRow>
                    <TableCell><strong>తేదీ</strong></TableCell>
                    <TableCell><strong>తిథి</strong></TableCell>
                    <TableCell><strong>నక్షత్రం</strong></TableCell>
                  </TableRow>
                  
                  <TableRow>
                    <TableCell>మార్చి 19</TableCell>
                    <TableCell>12 (శుక్ల)</TableCell>
                    <TableCell>రోహిణి</TableCell>
                  </TableRow>
                  
                  <TableRow>
                    <TableCell>మార్చి 20</TableCell>
                    <TableCell>13 (శుక్ల)</TableCell>
                    <TableCell>మృగశిర</TableCell>
                  </TableRow>
                  
                  <TableRow sx={{ backgroundColor: "#fff3e0" }}>
                    <TableCell>ఏప్రిల్ 19</TableCell>
                    <TableCell>30 (కృష్ణ)</TableCell>
                    <TableCell>రేవతి</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Ayanamsa Section */}
        <Grid item xs={12}>
          <Paper sx={{ p: 4 }}>
            <Typography variant="h4" fontWeight="bold" mb={3} gutterBottom>
              🌌 ఆయనాంశం (Ayanamsa)
            </Typography>
            <Typography variant="body1" fontSize="1.2rem" lineHeight={1.8}>
              ఆయనాంశం, సూర్యుడు మరియు చంద్రుడి స్థానాల మధ్య అవస్థాయిని తెలియజేస్తుంది. 
              <strong>లహిరి అయనాంశం</strong> తెలుగు పంచాంగంలో స్టాండర్డ్.
            </Typography>
            <Box sx={{ 
              mt: 3, 
              p: 3, 
              backgroundColor: "#e8f5e8", 
              borderRadius: 2,
              textAlign: "center"
            }}>
              <Typography variant="h6" fontWeight="bold">
                2025లో: ~24° 10'
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* Key Points */}
        <Grid item xs={12}>
          <Paper sx={{ p: 4 }}>
            <Typography variant="h4" fontWeight="bold" mb={4} gutterBottom>
              ✨ ముఖ్యమైన విషయాలు
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Card elevation={1}>
                  <CardContent>
                    <Typography variant="h6" color="primary" gutterBottom>
                      తిథి + నక్షత్రం
                    </Typography>
                    <Typography variant="body2">
                      ముహూర్తాలు, పూజలు నిర్ణయం
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <Card elevation={1}>
                  <CardContent>
                    <Typography variant="h6" color="success" gutterBottom>
                      పక్షం
                    </Typography>
                    <Typography variant="body2">
                      శుక్ల (వృద్ధి) vs కృష్ణ (క్షయం)
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12}>
                <Card elevation={1}>
                  <CardContent>
                    <Typography variant="h6" color="warning" gutterBottom>
                      కరణం + యోగం
                    </Typography>
                    <Typography variant="body2">
                      ఖచ్చితమైన సమయాలు & ముహూర్తాలు
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      {/* CTA */}
      <Paper sx={{ p: 4, mt: 6, textAlign: "center" }}>
        <Typography variant="h5" fontWeight="bold" mb={2}>
          🚀 పంచాంగం లెక్కించడానికి
        </Typography>
        <Link href="/panchang">
          <Button variant="contained" size="large">
            📅 ఈ రోజు పంచాంగం చూడండి
          </Button>
        </Link>
      </Paper>
    </Container>
  );
};

export default PanchangExplanationPage;
