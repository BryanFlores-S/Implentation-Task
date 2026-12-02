const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 4002;
const wsdlContent = fs.readFileSync(path.join(__dirname, 'reservation.wsdl'), 'utf8');

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/soap?wsdl') {
    res.writeHead(200, { 'Content-Type': 'text/xml; charset=utf-8' });
    res.end(wsdlContent);
    return;
  }

  if (req.method === 'POST' && req.url === '/soap') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      const match = body.match(/<appointmentId>(.*?)<\/appointmentId>/);
      const appointmentId = match ? match[1] : 'apt_01';

      const soapResponse = `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <GetAppointmentStatusResponse xmlns="http://uce.edu.ec/reservation/soap">
      <appointmentId>${appointmentId}</appointmentId>
      <status>CONFIRMED</status>
    </GetAppointmentStatusResponse>
  </soap:Body>
</soap:Envelope>`;

      res.writeHead(200, { 'Content-Type': 'text/xml; charset=utf-8' });
      res.end(soapResponse);
    });
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`SOAP Demo Service running at http://localhost:${PORT}/soap (WSDL: ?wsdl)`);
});