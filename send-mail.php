<?php
if ($_SERVER["REQUEST_METHOD"] === "POST") {

  // =======================
  // HONEYPOT SPAM-BESKYTTELSE
  // =======================
  if (!empty($_POST['website'])) {
      exit;
  }

  // =======================
  // MAIL TIL DIG
  // =======================
  $to = "nj@aarhusguitars.dk";

  $subject = "Kontakt: " . ($_POST["subject"] ?? "Ingen emne");

  $message =
    "Navn: " . ($_POST["name"] ?? "") . "\n" .
    "Email: " . ($_POST["email"] ?? "") . "\n" .
    "Telefon: " . ($_POST["phone"] ?? "") . "\n\n" .
    "Besked:\n" . ($_POST["message"] ?? "");

  $headers  = "From: Aarhus Guitars <no-reply@aarhusguitars.dk>\r\n";
  $headers .= "Reply-To: " . ($_POST["email"] ?? "") . "\r\n";
  $headers .= "Content-Type: text/plain; charset=UTF-8";

  mail($to, $subject, $message, $headers);

  // =======================
  // AUTO-SVAR TIL KUNDEN
  // =======================
  $customerEmail = $_POST["email"] ?? "";
  $customerName  = $_POST["name"] ?? "";

  if (!empty($customerEmail)) {

    $autoSubject = "Tak for din besked – Aarhus Guitars";

    $autoMessage =
      "Hej $customerName\n\n" .
      "Tusind tak for din besked – Jeg har modtaget den og vender tilbage hurtigst muligt!\n\n" .

"Med venlig hilsen/Best regards,\n\n".
 
"Nicolai Brørup Jørgensen\n".
"Aarhus Guitars\n".
"aarhusguitars.dk\n".
"E-mail: nj@aarhusguitars.dk\n".
"Phone: +45 22 32 18 08\n".
"Instagram: www.instagram.com/aarhusguitars\n".
"Facebook: www.facebook.com/aarhusguitars".
"\n\n" .
      "Din besked:\n" .
      ($_POST["message"] ?? "") ; 

$autoHeaders  = "From: Aarhus Guitars <no-reply@aarhusguitars.dk>\r\n";
$autoHeaders .= "Reply-To: no-reply@aarhusguitars.dk\r\n";
$autoHeaders .= "Content-Type: text/plain; charset=UTF-8";

    mail($customerEmail, $autoSubject, $autoMessage, $autoHeaders);
  }


  // =======================
  // REDIRECT TILBAGE
  // =======================
  $redirect = $_SERVER['HTTP_REFERER'] ?? '/';
  header("Location: " . $redirect . "?sendt=1");
  exit;
}
?>
