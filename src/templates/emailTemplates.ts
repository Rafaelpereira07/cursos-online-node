export function resetPasswordTemplate(code: string) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: Arial, sans-serif;
      background-color: #f5f5f5;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      padding: 40px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
    }
    .header h1 {
      color: #333;
      margin: 0;
      font-size: 24px;
    }
    .content {
      color: #555;
      line-height: 1.6;
      margin-bottom: 30px;
    }
    .code-box {
      background-color: #f0f0f0;
      border: 2px solid #007bff;
      border-radius: 4px;
      padding: 20px;
      text-align: center;
      margin: 20px 0;
    }
    .code {
      font-size: 32px;
      font-weight: bold;
      color: #007bff;
      letter-spacing: 5px;
    }
    .warning {
      background-color: #fff3cd;
      border-left: 4px solid #ffc107;
      padding: 15px;
      margin: 20px 0;
      border-radius: 4px;
      color: #856404;
    }
    .footer {
      text-align: center;
      color: #999;
      font-size: 12px;
      margin-top: 30px;
      border-top: 1px solid #eee;
      padding-top: 20px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Redefinir Senha</h1>
    </div>

    <div class="content">
      <p>Olá!</p>
      <p>Você solicitou para redefinir sua senha. Use o código abaixo para continuar com o processo:</p>

      <div class="code-box">
        <div class="code">${code}</div>
      </div>

      <p>Este código é válido por <strong>30 minutos</strong>.</p>

      <div class="warning">
        <strong>⚠️ Aviso de Segurança:</strong>
        <p>Se você não solicitou a redefinição de senha, por favor ignore este email. Sua conta permanecerá segura.</p>
      </div>

      <p>Se você tiver dúvidas, entre em contato com nosso suporte.</p>
    </div>

    <div class="footer">
      <p>Este é um email automático. Por favor, não responda este email.</p>
      <p>&copy; 2026 Seu App. Todos os direitos reservados.</p>
    </div>
  </div>
</body>
</html>`;
}

export function activityReportTemplate(userName: string, logs: Array<{ createdAt: Date; action: string; success: boolean; details?: string }>) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: Arial, sans-serif;
      background-color: #f5f5f5;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      padding: 40px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
    }
    .header h1 {
      color: #333;
      margin: 0;
      font-size: 24px;
    }
    .content {
      color: #555;
      line-height: 1.6;
      margin-bottom: 30px;
    }
    .log-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    .log-table th,
    .log-table td {
      border: 1px solid #e0e0e0;
      padding: 12px;
      text-align: left;
    }
    .log-table th {
      background-color: #f8f9fa;
      color: #333;
    }
    .status-success {
      color: #28a745;
      font-weight: bold;
    }
    .status-failure {
      color: #dc3545;
      font-weight: bold;
    }
    .footer {
      text-align: center;
      color: #999;
      font-size: 12px;
      margin-top: 30px;
      border-top: 1px solid #eee;
      padding-top: 20px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Relatório de Ações</h1>
    </div>

    <div class="content">
      <p>Olá ${userName},</p>
      <p>Aqui estão as últimas ações realizadas em sua conta:</p>

      <table class="log-table">
        <thead>
          <tr>
            <th>Data / Hora</th>
            <th>Ação</th>
            <th>Status</th>
            <th>Detalhes</th>
          </tr>
        </thead>
        <tbody>
          ${logs
            .map(
              (log) => `
                <tr>
                  <td>${log.createdAt.toISOString().replace("T", " ").substring(0, 19)}</td>
                  <td>${log.action}</td>
                  <td class="${log.success ? "status-success" : "status-failure"}">${log.success ? "Sucesso" : "Falha"}</td>
                  <td>${log.details ?? "-"}</td>
                </tr>
              `,
            )
            .join("")}
        </tbody>
      </table>

      <p>Se precisar de ajuda, estamos à disposição.</p>
    </div>

    <div class="footer">
      <p>Este é um email automático. Por favor, não responda este email.</p>
      <p>&copy; 2026 Seu App. Todos os direitos reservados.</p>
    </div>
  </div>
</body>
</html>`;
}
