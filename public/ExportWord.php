<?php 
session_start();
include("Connection.php");
putInLog($link, "Exportation", "Export-ListTerms", 'Dictionary', $_SESSION["PERSONID"]);

require 'vendor/autoload.php';

// Création du nouveau document
$phpWord = new \PhpOffice\PhpWord\PhpWord();
//\PhpOffice\PhpWord\Settings::setOutputEscapingEnabled(true);

// Définition de la police par défaut
//$textSize = 8;
//$textSize = 9;
$textSize = 10;
//$textSize = 11;
//$textSize = 12;
$spaceBefore = 2;
//$spaceBefore = 4;
//$spaceBefore = 6;
//$spaceBefore = 8;
//$spaceBefore = 10;

$phpWord->setDefaultFontName('Times New Roman');
$phpWord->setDefaultFontSize($textSize);
$phpWord->setDefaultParagraphStyle(array('spaceBefore' => 0, 'spaceAfter' => 0, 'lineHeight' => 1));

//------------------------------------------------- Début du Contenu ---------------------------------------------------//
// Définition des informations du document 
$properties = $phpWord->getDocInfo();
$properties->setCreator($_SESSION["PERSONID"]);
$properties->setTitle("Dictionary of computer science");
$properties->setDescription('Dictionary of computer science');
$properties->setCategory('Dictionary of computer science');
$properties->setLastModifiedBy($_SESSION["PERSONID"]);
$properties->setCreated(mktime(0, 0, 0, 3, 12, 2014));
$properties->setModified(mktime(0, 0, 0, 3, 14, 2014));
$properties->setSubject('List of Terms');
$properties->setKeywords('Dictionary of computer science, ' . $_SESSION["PERSONID"]);

$oddSectionMargins = array(
	'marginTop' => \PhpOffice\PhpWord\Shared\Converter::cmToTwip(1.27),
	'marginBottom' => \PhpOffice\PhpWord\Shared\Converter::cmToTwip(1.27),
	'marginLeft' => \PhpOffice\PhpWord\Shared\Converter::cmToTwip(2),
	'marginRight' => \PhpOffice\PhpWord\Shared\Converter::cmToTwip(1.27),
    'rtl' => true // This enables right-to-left direction for the section
);

// Définition des Styles des textes
$valignCenter = array('valign' => 'center');
$bold = array('bold' => true);
$alignmentCenter = array('alignment' => 'center');
$alignmentRight = array('alignment' => 'right');
$alignmentLeft = array('alignment' => 'left');
$bigTitle = array('name' => 'Arial Black','size' => 100, 'color' => '000000', 'bold' => true);

$languages = "";
if ($_GET["order"] == "ENGLISH" || $_GET["order"] == "FRENCH"){
	// Add titles and subtitles styles
	$phpWord->addTitleStyle(1, array('name' => 'Arial Black','size' => 20, 'color' => '000000', 'bold' => true), array('alignment' => 'center', 'numStyle' => 'decimal', 'numLevel' => 0));
	$phpWord->addTitleStyle(2, array('name' => 'Arial Black','size' => 14, 'color' => '000000', 'bold' => true), array('spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip(10), 'numStyle' => 'decimal', 'numLevel' => 1));
	$phpWord->addTitleStyle(3, array('name' => 'Arial Black','size' => 12, 'color' => '000000'), array('spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip(10), 'numStyle' => 'decimal', 'numLevel' => 2));
	
	$titleText = array('name' => 'Impact', 'bold' => true, 'size' => 48);
	$titleParagraph = array('alignment' => 'center', 'spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip(360), 'hanging' => -1);
	$languagesText = array('name' => 'Cooper Black', 'bold' => true, 'size' => 24);
	$languagesParagraph = array('alignment' => 'center', 'spaceAfter' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip(12));
	
	$rightToLeft = false;
	$headerOddStyle = array('alignment' => 'right');
	$headerEvenStyle = array('alignment' => 'left');
	$appendicesStyle = array('name' => 'Calibri', 'size' => 12);
	$author = "Abdelghani BAKHTOUCHI";
	
	if ($_GET["order"] == "ENGLISH"){
		if ($_GET["ENGLISHDEFINITION"] == "" && $_GET["FRENCHDEFINITION"] == "" && $_GET["ARABICDEFINITION"] == ""){	
			$title = "Glossary of computer science";
		}
		else {
			$title = "Dictionary of computer science";
		}
		if ($_GET["FRENCHTERM"] == "on" || $_GET["ARABICTERM"] == "on" ){
			$languages = "English";
		}
	}
	else {
		if ($_GET["ENGLISHDEFINITION"] == "" && $_GET["FRENCHDEFINITION"] == "" && $_GET["ARABICDEFINITION"] == ""){	
			$title = "Glossaire informatique";
		}
		else {
			$title = "Dictionnaire informatique";
		}	
		if ($_GET["ENGLISHTERM"] == "on" || $_GET["ARABICTERM"] == "on" ){
			$languages = "Français";
		}
	}
}
else {
	$phpWord->addTitleStyle(1, array('name' => 'Simplified Arabic','size' => 22, 'color' => '000000', 'bold' => true), array('alignment' => 'center', 'bidi' => true, 'numStyle' => 'decimal', 'numLevel' => 0));
	$phpWord->addTitleStyle(2, array('name' => 'Simplified Arabic','size' => 16, 'color' => '000000', 'bold' => true), array('bidi' => true, 'spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip(10), 'numStyle' => 'decimal', 'numLevel' => 1));
	$phpWord->addTitleStyle(3, array('name' => 'Simplified Arabic','size' => 14, 'color' => '000000'), array('bidi' => true, 'spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip(10), 'numStyle' => 'decimal', 'numLevel' => 2));

	$titleText = array('name' => 'ALAWI-3-1', 'bold' => true, 'size' => 72);
	$titleParagraph = array('alignment' => 'center', 'bidi' => true, 'spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip(360), 'hanging' => -1);
	$languagesText = array('name' => 'Aref Ruqaa', 'bold' => true, 'size' => 24);
	$languagesParagraph = array('alignment' => 'center', 'bidi' => true, 'spaceAfter' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip(12));
		
	$headerOddStyle = array('alignment' => 'left', 'bidi' => true);
	$headerEvenStyle = array('alignment' => 'right', 'bidi' => true);
		
	$appendicesStyle = array('name' => 'Arabic Typesetting', 'size' => 13);
	$author = "عبد الغني بختوشي";
	if ($_GET["ENGLISHDEFINITION"] == "" && $_GET["FRENCHDEFINITION"] == "" && $_GET["ARABICDEFINITION"] == ""){	
		$title = "معجم الإعلام الآلي";
	}
	else {
		$title = "قاموس الإعلام الآلي";
	}		
	if ($_GET["ENGLISHTERM"] == "on" || $_GET["FRENCHTERM"] == "on" ){
		$languages = "عربي";
	}
	$rightToLeft = true;
}

if ($_GET["ENGLISHTERM"] == "on" && $_GET["order"] != "ENGLISH") {
	if ($_GET["order"] == "FRENCH") {
		$languages .= " - Anglais";
	}
	else {
		$languages .= " - إنجليزي";
	}
}

if ($_GET["FRENCHTERM"] == "on" && $_GET["order"] != "FRENCH") {
	if ($_GET["order"] == "ENGLISH") {
		$languages .= " - French";
	}
	else {
		$languages .= " - فرنسي";
	}
}

if ($_GET["ARABICTERM"] == "on" && $_GET["order"] != "ARABIC") {
	if ($_GET["order"] == "ENGLISH") {
		$languages .= " - Arabic";
	}
	else {
		$languages .= " - Arabe";
	}
}	

//include("ExportWord_Cover.php");
//include("ExportWord_Introduction.php");
// Liste of Terms
$previousFirstChar = "";
$currentFirstChar = "";
$query = $_SESSION["queryTermExport"]; //echo $query;
//$query = "SELECT * FROM term where ENGLISH < 'Direction of arrival' and APPENDIXID = 0 ORDER BY ENGLISH";
//$query = "SELECT * FROM term where ENGLISH < 'Direction of arrival' and APPENDIXID = 0 ORDER BY FRENCH";
//$query = "SELECT * FROM term where ENGLISH < 'Direction of arrival' and APPENDIXID = 0 ORDER BY ARABIC";
//$query = "SELECT * FROM term ORDER BY ENGLISH limit 0, 2500";
//$query = "select * from TERM where 1 and ( (APPENDIXID = '0')) order by CONCAT(IF(LEFT(ENGLISH, 1) REGEXP '^[^A-Za-z]', '0', '1'), ENGLISH) ASC, ENGLISHDEFINITIONNBR limit 0, 2500";
//$query = "SELECT * FROM term where TERMID in (select TERMID from attached) ORDER BY ENGLISH";
//$query = "SELECT * FROM term ORDER BY ENGLISH";
//$query = "SELECT * FROM term where TERMID >= 0 and TERMID < 200 ORDER BY ENGLISH";


$result = mysqli_query($link, $query) or die(mysqli_error($link));
$pos = 1;
$tableHeader = false;
while($row = mysqli_fetch_assoc($result)) {	
	
	// Set mirror margins for the entire document
	$phpWord->getSettings()->setMirrorMargins(true);		
	$phpWord->getSettings()->setEvenAndOddHeaders(true);	
	
	// Define all special characters that should be grouped under "#"
	$specialChars = array('#', '@', 'δ', 'Δ', 'λ', 'µ');
	
	if ($_GET["order"] == "ENGLISH"){
		$firstChar = substr($row["ENGLISH"], 0, 1);
		
		// Check for numeric (0-9)
		if (is_numeric($firstChar)) {
			$currentFirstChar = "#";
		}
		// Check for special characters
		elseif (in_array($firstChar, $specialChars)) {
			$currentFirstChar = "#";
		}
		// Check for alphabetic A-Z (case insensitive)
		elseif (ctype_alpha($firstChar) && strtoupper($firstChar) >= 'A' && strtoupper($firstChar) <= 'Z') {
			$currentFirstChar = strtoupper($firstChar);
		}
		// Everything else goes to "#"
		else {
			$currentFirstChar = "#";
		}
	}
	elseif ($_GET["order"] == "FRENCH"){
		$firstChar = mb_substr($row["FRENCH"], 0, 1, 'UTF-8');
		
		// Check for numeric (0-9)
		if (is_numeric($firstChar)) {
			$currentFirstChar = "#";
		}
		// Check for special characters
		elseif (in_array($firstChar, $specialChars)) {
			$currentFirstChar = "#";
		}
		// Check for alphabetic (including accented characters)
		else {
			$normalizedChar = NormalizeCharForPHP($firstChar); 
			
			if (ctype_alpha($normalizedChar) && strtoupper($normalizedChar) >= 'A' && strtoupper($normalizedChar) <= 'Z') {
				$currentFirstChar = strtoupper($normalizedChar);
			} else {
				$currentFirstChar = "#";
			}
		}
	}else {
    // ARABIC section
    $firstChar = mb_substr($row["ARABIC"], 0, 1, 'UTF-8');
    $firstCharUpper = mb_strtoupper($firstChar, 'UTF-8');
    
    // Define special characters that should be grouped under "#"
    $specialChars = array('#', '@', 'δ', 'Δ', 'λ', 'µ');
    
    // Check for Arabic characters first
    $arabicPattern = '/\p{Arabic}/u';
    if (preg_match($arabicPattern, $firstChar)) {
        // Handle Arabic variations
        if ($firstCharUpper == "أ" || $firstCharUpper == "إ" || $firstCharUpper == "آ"){
            $currentFirstChar = "ا";
        } else {
            $currentFirstChar = $firstCharUpper;
        }
    }
    // Check for numeric (0-9)
    elseif (is_numeric($firstChar)) {
        $currentFirstChar = "#";
    }
    // Check for special characters
    elseif (in_array($firstChar, $specialChars, true)) {
        $currentFirstChar = "#";
    }
    // Check for Latin alphabet A-Z
    elseif (ctype_alpha($firstChar) && 
            ($firstCharUpper >= 'A' && $firstCharUpper <= 'Z')) {
        $currentFirstChar = $firstCharUpper;
    }
    // Everything else goes to "#"
    else {
        $currentFirstChar = "#";
    }
}
	/*else {
		// ARABIC logic remains similar to what you had
		$currentFirstChar = strtoupper(mb_substr($row["ARABIC"], 0, 1, 'UTF-8'));
		if ($currentFirstChar == "أ" || $currentFirstChar == "إ"|| $currentFirstChar == "آ"){
			$currentFirstChar = "ا";
		}
		$arabicPattern = '/\p{Arabic}/u';
		if (!preg_match($arabicPattern, $currentFirstChar)) {
			$currentFirstChar = "#"; // All non-Arabic characters go to "#"
		}
	}*/	
	/*if ($_GET["order"] == "ENGLISH"){
		$currentFirstChar = strtoupper(substr($row["ENGLISH"], 0, 1));
		if ($currentFirstChar < 'A'){
			$currentFirstChar = "1";
		}
		elseif ($currentFirstChar > 'Z'){
			$currentFirstChar = "#";
		}
	}
	elseif ($_GET["order"] == "FRENCH"){
		//$currentFirstChar = strtoupper(substr($row["FRENCH"], 0, 1));
		$currentFirstChar = mb_strtoupper(mb_substr($row["FRENCH"], 0, 1));
		//if (!preg_match('/^[A-Za-zÀ-ÖØ-öø-ÿ]+$/', $currentFirstChar)) {
		//if (array_key_exists($currentFirstChar, $specialCharacters)) {
		if (isset($specialCharacters[$currentFirstChar])){
			$currentFirstChar = $specialCharacters[$currentFirstChar];
		}
		elseif ($currentFirstChar < 'A'){
			$currentFirstChar = "1";
		}	
		elseif ($currentFirstChar > 'Z'){
			$currentFirstChar = "#";
		}		
	}
	else {
		$currentFirstChar = strtoupper(mb_substr($row["ARABIC"], 0, 1, 'UTF-8'));
		if ($currentFirstChar == "أ" || $currentFirstChar == "إ"|| $currentFirstChar == "آ"){
			$currentFirstChar = "ا";
		}
		$arabicPattern = '/\p{Arabic}/u';
		if (!preg_match($arabicPattern, $currentFirstChar)) {
			if ($currentFirstChar < 'A'){
				$currentFirstChar = "1";
			}	
			elseif ($currentFirstChar > 'Z'){
				$currentFirstChar = "#";
			}				
		}
	}*/
	if ($previousFirstChar != $currentFirstChar){
		// Content sections
		$section = $phpWord->addSection($oddSectionMargins);

		// Add header/footer for odd pages
		$headerOdd = $section->addHeader('default');
		$text = $headerOdd->createTextRun($headerOddStyle);
		$text->addText(htmlspecialchars($currentFirstChar), array('name' => 'Arial Black', 'bold' => true, 'size' => 14));
		
		$textBoxWidth = 45;
		$leftPosition = 21 * 28.35 - $textBoxWidth + 10.5;
		$topPosition = $pos * 28.35 + 4; 
		$pos++;
		if ($pos == 28){
			$pos = 1;
		}
		$textBoxStyle = array(
			'width' => $textBoxWidth,
			'height' => 30,
			'borderSize' => 0,
			'borderColor' => 'none',
			'positioning' => 'absolute',
			'posHorizontal' => 'absolute',
			'posHorizontalRel' => 'page',
			'posVertical' => 'absolute',
			'posVerticalRel' => 'page',
			'marginTop' => $topPosition,
			'marginLeft' => $leftPosition
		);
		$textBox = $headerOdd->addTextBox($textBoxStyle);
		$table = $textBox->addTable(array('borderSize' => 0, 'cellMargin' => 0));
		$table->addRow();
		$cell = $table->addCell(650, array('width' => 650, 'valign' => 'center', 'bgColor' => $colors[$pos - 1]));
		$cell->addText(" ".htmlspecialchars($currentFirstChar), array('name' => 'Arial Black', 'bold' => true, 'size' => 14), $alignmentLeft);
			
		$footerOdd = $section->addFooter('default');
		$footerOdd->addPreserveText('{PAGE}', array('name' => 'Calibri', 'size' => 11), $alignmentCenter);
		
		// Add header/footer for even pages
		$headerEven = $section->addHeader('even');
		$text = $headerEven->createTextRun($headerEvenStyle);
		$text->addText(" ".htmlspecialchars($currentFirstChar), array('name' => 'Arial Black', 'bold' => true, 'size' => 14)); 
		
		$leftPosition = -0.4 * 28.35; 
		$textBoxStyle = array(
			'width' => $textBoxWidth,
			'height' => 30,
			'borderSize' => 0,
			'borderColor' => 'none',
			'positioning' => 'absolute',
			'posHorizontal' => 'absolute',
			'posHorizontalRel' => 'page',
			'posVertical' => 'absolute',
			'posVerticalRel' => 'page',
			'marginTop' => $topPosition,
			'marginLeft' => $leftPosition
		);
		$textBox = $headerEven->addTextBox($textBoxStyle);
		$table = $textBox->addTable(array('borderSize' => 0, 'cellMargin' => 0));
		$table->addRow();
		$cell = $table->addCell(650, array('width' => 650, 'valign' => 'center', 'bgColor' => $colors[$pos - 1]));
		$cell->addText("   ".htmlspecialchars($currentFirstChar), array('name' => 'Arial Black', 'bold' => true, 'size' => 14), $alignmentCenter);
					
		$footerEven = $section->addFooter('even');
		$footerEven->addPreserveText('{PAGE}', array('name' => 'Calibri', 'size' => 11), $alignmentCenter);
						
		$section->addTitle(htmlspecialchars($currentFirstChar), 1);
		$section->addText(htmlspecialchars($currentFirstChar), $bigTitle, $alignmentCenter);
		$previousFirstChar = $currentFirstChar;
		$tableHeader = true;
	}	
	
	if ($languages != "" && $_GET["ENGLISHDEFINITION"] == "" && $_GET["FRENCHDEFINITION"] == "" && $_GET["ARABICDEFINITION"] == ""){// Glossary
		// Section break continuous (not to new page)
		//$section->getStyle()->setBreakType('continuous');
				
		$table = $section->addTable(array(
			'cellMarginLeft' => \PhpOffice\PhpWord\Shared\Converter::cmToTwip(0.1),
			'cellMarginRight' => \PhpOffice\PhpWord\Shared\Converter::cmToTwip(0.1),
			'unit' => 'pct',
			'width' => 5000
			));
		// Add Header to table
		if ($tableHeader){	
			$table->addRow(null, array('tblHeader' => true));
			if ($_GET["order"] == "FRENCH"){
				if ($_GET["FRENCHTERM"] == "on"){	
					$table->addCell(null, array('bgColor' => 'D3D3D3'))->addText("Français",  array('name' => 'Calibri', 'size' => $textSize + 1, 'bold' => true),$alignmentCenter);
				}
				if ($_GET["ENGLISHTERM"] == "on"){
					$table->addCell(null, array('bgColor' => 'D3D3D3'))->addText("Anglais",  array('name' => 'Calibri', 'size' => $textSize + 1, 'bold' => true),$alignmentCenter);
				}
				if ($_GET["ARABICTERM"] == "on"){
					$table->addCell(null, array('bgColor' => 'D3D3D3'))->addText("Arabe", array('name' => 'Calibri', 'size' => $textSize + 1, 'bold' => true),$alignmentCenter);
				}		
			}
			elseif($_GET["order"] == "ENGLISH") {
				if ($_GET["ENGLISHTERM"] == "on"){
					$table->addCell(null, array('bgColor' => 'D3D3D3'))->addText("English",  array('name' => 'Calibri', 'size' => $textSize + 1, 'bold' => true),$alignmentCenter);
				}
				if ($_GET["FRENCHTERM"] == "on"){	
					$table->addCell(null, array('bgColor' => 'D3D3D3'))->addText("French",  array('name' => 'Calibri', 'size' => $textSize + 1, 'bold' => true),$alignmentCenter);
				}
				if ($_GET["ARABICTERM"] == "on"){
					$table->addCell(null, array('bgColor' => 'D3D3D3'))->addText("Arabic", array('name' => 'Calibri', 'size' => $textSize + 1, 'bold' => true),$alignmentCenter);
				}				
			}
			else {
				if ($_GET["ENGLISHTERM"] == "on"){
					$table->addCell(null, array('bgColor' => 'D3D3D3'))->addText("إنجليزي",  array('name' => 'Arabic Typesetting', 'size' => $textSize + 6, 'bold' => true), array('bidi' => true, 'alignment' => 'center'));			
				}
				if ($_GET["FRENCHTERM"] == "on"){	
					$table->addCell(null, array('bgColor' => 'D3D3D3'))->addText("فرنسي",  array('name' => 'Arabic Typesetting', 'size' => $textSize + 6, 'bold' => true), array('bidi' => true, 'alignment' => 'center'));			
				}
				if ($_GET["ARABICTERM"] == "on"){
					$table->addCell(null, array('bgColor' => 'D3D3D3'))->addText("عربي", array('name' => 'Arabic Typesetting', 'size' => $textSize + 6, 'bold' => true), array('bidi' => true, 'alignment' => 'center'));			
				}				
			}	
				
			$tableHeader = false;
		}
		$table->addRow();
		if ($_GET["order"] == "FRENCH"){
			if ($_GET["FRENCHTERM"] == "on"){
				$French = htmlspecialchars($row["FRENCH"]);
				if ($row["FRENCHACRONYM"] != "") {
					$French .= " (".htmlspecialchars($row["FRENCHACRONYM"]).")";
				}
				else {
					$queryACRONYM = "	SELECT * FROM term 
										where FRENCHACRONYM = '".str_replace("'", "''", $row["FRENCH"])."'
										and (TERMID = '".str_replace("'", "''", $row["SYNONYMOF"])."'
										or SYNONYMOF = '".str_replace("'", "''", $row["SYNONYMOF"])."')";
					$resultACRONYM = mysqli_query($link, $queryACRONYM) or die(mysqli_error($link));
					if ($rowACRONYM = mysqli_fetch_array($resultACRONYM)){
						$French .= " (".htmlspecialchars($rowACRONYM["FRENCH"]).")";
					}
				}
				if ($row["FRENCHSOCALLED"] != "") {
					$French .= " / ".htmlspecialchars($row["FRENCHSOCALLED"]);
				}				
				$table->addCell()->addText($French, array('name' => 'Calibri', 'size' => $textSize + 1), array('spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip($spaceBefore + 2)));
			}		
			if ($_GET["ENGLISHTERM"] == "on"){
				$English = htmlspecialchars($row["ENGLISH"]);
				if ($row["ENGLISHACRONYM"] != "") {
					$English .= " (".htmlspecialchars($row["ENGLISHACRONYM"]).")";
				}
				else {
					$queryACRONYM = "	SELECT * FROM term 
										where ENGLISHACRONYM = '".str_replace("'", "''", $row["ENGLISH"])."'
										and (TERMID = '".str_replace("'", "''", $row["SYNONYMOF"])."'
										or SYNONYMOF = '".str_replace("'", "''", $row["SYNONYMOF"])."')";
					$resultACRONYM = mysqli_query($link, $queryACRONYM) or die(mysqli_error($link));
					if ($rowACRONYM = mysqli_fetch_array($resultACRONYM)){
						$English .= " (".htmlspecialchars($rowACRONYM["ENGLISH"]).")";
					}
				}	
				if ($row["ENGLISHSOCALLED"] != "") {
					$English .= " / ".htmlspecialchars($row["ENGLISHSOCALLED"]);
				}							
				$table->addCell()->addText($English, array('name' => 'Calibri', 'size' => $textSize + 1), array('spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip($spaceBefore + 2)));
			}
		}
		else {
			if ($_GET["ENGLISHTERM"] == "on"){
				$English = htmlspecialchars($row["ENGLISH"]);
				if ($row["ENGLISHACRONYM"] != "") {
					$English .= " (".htmlspecialchars($row["ENGLISHACRONYM"]).")";
				}
				else {
					$queryACRONYM = "	SELECT * FROM term 
										where ENGLISHACRONYM = '".str_replace("'", "''", $row["ENGLISH"])."'
										and (TERMID = '".str_replace("'", "''", $row["SYNONYMOF"])."'
										or SYNONYMOF = '".str_replace("'", "''", $row["SYNONYMOF"])."')";
					$resultACRONYM = mysqli_query($link, $queryACRONYM) or die(mysqli_error($link));
					if ($rowACRONYM = mysqli_fetch_array($resultACRONYM)){
						$English .= " (".htmlspecialchars($rowACRONYM["ENGLISH"]).")";
					}
				}					
				if ($row["ENGLISHSOCALLED"] != "") {
					$English .= " / ".htmlspecialchars($row["ENGLISHSOCALLED"]);
				}						
				$table->addCell()->addText($English, array('name' => 'Calibri', 'size' => $textSize + 1), array('spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip($spaceBefore + 2)));
			}
			if ($_GET["FRENCHTERM"] == "on"){
				$French = htmlspecialchars($row["FRENCH"]);
				if ($row["FRENCHACRONYM"] != "") {
					$French .= " (".htmlspecialchars($row["FRENCHACRONYM"]).")";
				}
				else {
					$queryACRONYM = "	SELECT * FROM term 
										where FRENCHACRONYM = '".str_replace("'", "''", $row["FRENCH"])."'
										and (TERMID = '".str_replace("'", "''", $row["SYNONYMOF"])."'
										or SYNONYMOF = '".str_replace("'", "''", $row["SYNONYMOF"])."')";
					$resultACRONYM = mysqli_query($link, $queryACRONYM) or die(mysqli_error($link));
					if ($rowACRONYM = mysqli_fetch_array($resultACRONYM)){
						$French .= " (".htmlspecialchars($rowACRONYM["FRENCH"]).")";
					}
				}		
				if ($row["FRENCHSOCALLED"] != "") {
					$French .= " / ".htmlspecialchars($row["FRENCHSOCALLED"]);
				}								
				$table->addCell()->addText($French, array('name' => 'Calibri', 'size' => $textSize + 1), array('spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip($spaceBefore + 2)));
			}
		}
		
		if ($_GET["ARABICTERM"] == "on"){
			$Arabic = htmlspecialchars($row["ARABIC"]);
			if ($row["ARABICACRONYM"] == "") {
				$queryACRONYM = "	SELECT * FROM term 
									where ARABICACRONYM = '".str_replace("'", "''", $row["ARABIC"])."'
									and (TERMID = '".str_replace("'", "''", $row["SYNONYMOF"])."'
									or SYNONYMOF = '".str_replace("'", "''", $row["SYNONYMOF"])."')";
				$resultACRONYM = mysqli_query($link, $queryACRONYM) or die(mysqli_error($link));
				if ($rowACRONYM = mysqli_fetch_array($resultACRONYM)){
					$Arabic = $rowACRONYM["ARABIC"];
				}
			}
			if ($row["ARABICSOCALLED"] != "") {
				$Arabic .= " \ ".htmlspecialchars($row["ARABICSOCALLED"]);
			}												
			$table->addCell()->addText($Arabic, array('name' => 'Arabic Typesetting', 'size' => $textSize + 6), array('bidi' => true, 'alignment' => 'left', 'spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip($spaceBefore + 2)));
		}
	}
	else {	// Dictionary
		// Section break continuous (not to new page)
		//$section->getStyle()->setBreakType('continuous');
		// Multicolumns
		$section->getStyle()->setColsNum(2);
		$section->getStyle()->setColsSpace(200); // Space between columns in twips (720 twips = 0.5 inches, 1cm = 567 twips)

		if ($_GET["order"] == "ENGLISH"){
			termDefinition($spaceBefore, "ENGLISH", $_GET["ENGLISHTERM"], $section, $row, $_GET["ENGLISHDEFINITION"], $_GET["ENGLISHSYNONYMOF"], $_GET["ENGLISHSUPERTOPICOF"], $_GET["ENGLISHSUBTOPICOF"], $_GET["ENGLISHSEEALSO"], $_GET["ENGLISHCOMPARETO"], 
							" Also called ", " See ", "Synonym of ", "Super topic of ", "Sub topic of ", "See also ", "Compare to ", $textSize, $link);
							
			termDefinition(0, "FRENCH", $_GET["FRENCHTERM"], $section, $row, $_GET["FRENCHDEFINITION"], $_GET["FRENCHSYNONYMOF"], $_GET["FRENCHSUPERTOPICOF"], $_GET["FRENCHSUBTOPICOF"], $_GET["FRENCHSEEALSO"], $_GET["FRENCHCOMPARETO"], 
							" Aussi ", " Voir ", "Synonyme de ", "Domaine supérieur de ", "Sous-domaine de ", "Voir aussi ", "Comparer avec ", $textSize, $link);
			
			termDefinition(0, "ARABIC", $_GET["ARABICTERM"], $section, $row, $_GET["ARABICDEFINITION"], $_GET["ARABICSYNONYMOF"], $_GET["ARABICSUPERTOPICOF"], $_GET["ARABICSUBTOPICOF"], $_GET["ARABICSEEALSO"], $_GET["ARABICCOMPARETO"], 
							" أيضا ", " انظر ", "مرادف ", "أصل ", "فرع من ", "انظر أيضا ", "قارن مع ", $textSize, $link);
		}
		elseif ($_GET["order"] == "FRENCH"){
			termDefinition($spaceBefore, "FRENCH", $_GET["FRENCHTERM"], $section, $row, $_GET["FRENCHDEFINITION"], $_GET["FRENCHSYNONYMOF"], $_GET["FRENCHSUPERTOPICOF"], $_GET["FRENCHSUBTOPICOF"], $_GET["FRENCHSEEALSO"], $_GET["FRENCHCOMPARETO"], 
							" Aussi ", " Voir ", "Synonyme de ", "Domaine supérieur de ", "Sous-domaine de ", "Voir aussi ", "Comparer avec ", $textSize, $link);
			
			termDefinition(0, "ENGLISH", $_GET["ENGLISHTERM"], $section, $row, $_GET["ENGLISHDEFINITION"], $_GET["ENGLISHSYNONYMOF"], $_GET["ENGLISHSUPERTOPICOF"], $_GET["ENGLISHSUBTOPICOF"], $_GET["ENGLISHSEEALSO"], $_GET["ENGLISHCOMPARETO"], 
							" Also called ", " See ", "Synonym of ", "Super topic of ", "Sub topic of ", "See also ", "Compare to ", $textSize, $link);
			
			termDefinition(0, "ARABIC", $_GET["ARABICTERM"], $section, $row, $_GET["ARABICDEFINITION"], $_GET["ARABICSYNONYMOF"], $_GET["ARABICSUPERTOPICOF"], $_GET["ARABICSUBTOPICOF"], $_GET["ARABICSEEALSO"], $_GET["ARABICCOMPARETO"], 
							" أيضا ", " انظر ", "مرادف ", "أصل ", "فرع من ", "انظر أيضا ", "قارن مع ", $textSize, $link);
		}		
		if ($_GET["order"] == "ARABIC"){
			termDefinition($spaceBefore, "ARABIC", $_GET["ARABICTERM"], $section, $row, $_GET["ARABICDEFINITION"], $_GET["ARABICSYNONYMOF"], $_GET["ARABICSUPERTOPICOF"], $_GET["ARABICSUBTOPICOF"], $_GET["ARABICSEEALSO"], $_GET["ARABICCOMPARETO"], 
							" أيضا ", " انظر ", "مرادف ", "أصل ", "فرع من ", "انظر أيضا ", "قارن مع ", $textSize, $link);
									
			termDefinition(0, "ENGLISH", $_GET["ENGLISHTERM"], $section, $row, $_GET["ENGLISHDEFINITION"], $_GET["ENGLISHSYNONYMOF"], $_GET["ENGLISHSUPERTOPICOF"], $_GET["ENGLISHSUBTOPICOF"], $_GET["ENGLISHSEEALSO"], $_GET["ENGLISHCOMPARETO"], 
							" Also called ", " See ", "Synonym of ", "Super topic of ", "Sub topic of ", "See also ", "Compare to ", $textSize, $link);
							
			termDefinition(0, "FRENCH", $_GET["FRENCHTERM"], $section, $row, $_GET["FRENCHDEFINITION"], $_GET["FRENCHSYNONYMOF"], $_GET["FRENCHSUPERTOPICOF"], $_GET["FRENCHSUBTOPICOF"], $_GET["FRENCHSEEALSO"], $_GET["FRENCHCOMPARETO"], 
							" Aussi ", " Voir ", "Synonyme de ", "Domaine supérieur de ", "Sous domaine de ", "Voir aussi ", "Comparer avec ", $textSize, $link);
		}		
	}
}

// Liste of Appendixes
$queryAPPENDIX = "select * from APPENDIX order by APPENDIXORDER"; 
$resultAPPENDIX = mysqli_query($link, $queryAPPENDIX) or die(mysqli_error($link));
$appendixNbr = 0;
while($rowAPPENDIX = mysqli_fetch_assoc($resultAPPENDIX)) {
	$appendixNbr++;
	// Appendix title	
	if ($_GET["order"] == "ENGLISH" || $_GET["order"] == "FRENCH"){
		if ($_GET["order"] == "ENGLISH"){	
			$appendix = "Appendix ";
			$appendixTitle = $rowAPPENDIX["ENGLISHAPPENDIX"];
		}
		else {
			$appendix = "Annexe ";
			$appendixTitle = $rowAPPENDIX["FRENCHAPPENDIX"];
		}
	}
	else {
		$appendix = "ملحق ";
		$appendixTitle = $rowAPPENDIX["ARABICAPPENDIX"];
	}	

	$section = $phpWord->addSection($oddSectionMargins);	
	// Add header/footer for odd pages
	$headerOdd = $section->addHeader('default');
	$text = $headerOdd->createTextRun($headerOddStyle);
	$text->addText(htmlspecialchars($appendix.$appendixNbr." ".$appendixTitle), $appendicesStyle); 	

	$footerOdd = $section->addFooter('default');
	$footerOdd->addPreserveText('{PAGE}', array('name' => 'Calibri', 'size' => 11), $alignmentCenter);	

	// Add header/footer for even pages
	$headerEven = $section->addHeader('even');
	$text = $headerEven->createTextRun($headerEvenStyle);
	$text->addText(htmlspecialchars($appendix.$appendixNbr." ".$appendixTitle), $appendicesStyle); 

	$footerEven = $section->addFooter('even');
	$footerEven->addPreserveText('{PAGE}', array('name' => 'Calibri', 'size' => 11), $alignmentCenter);	

	$section->addTitle($appendix.$appendixNbr." ".$appendixTitle, 1);
	
	if ($_GET["ENGLISHTERM"] == "on" && $_GET["order"] != "ENGLISH") {
		$textRun = $section->addTextRun($alignmentCenter);
		$textRun->addText("Appendix ".$appendixNbr." ".$rowAPPENDIX["ENGLISHAPPENDIX"], array('name' => 'Calibri', 'size' => 12, 'bold' => true));
	}
	
	if ($_GET["FRENCHTERM"] == "on" && $_GET["order"] != "FRENCH") {
		$textRun = $section->addTextRun($alignmentCenter);
		$textRun->addText("Annexe ".$appendixNbr." ".$rowAPPENDIX["FRENCHAPPENDIX"], array('name' => 'Calibri', 'size' => 12, 'bold' => true));
	}
	
	if ($_GET["ARABICTERM"] == "on" && $_GET["order"] != "ARABIC") {
		$textRun = $section->addTextRun(array('alignment' => 'center', 'bidi' => true));
		$textRun->addText("ملحق ".$appendixNbr." ".$rowAPPENDIX["ARABICAPPENDIX"], array('name' => 'Simplified Arabic', 'size' => 14, 'bold' => true));
	}	
		
	$table = $section->addTable(array('alignment' => 'center', 		
		'cellMarginLeft' => \PhpOffice\PhpWord\Shared\Converter::cmToTwip(0.1),
		'cellMarginRight' => \PhpOffice\PhpWord\Shared\Converter::cmToTwip(0.1),
		'unit' => 'pct',
		'width' => 5000
		));
	// Appendix	content
	$queryAPPENDIXContent = "select * from Term where APPENDIXID = '".$rowAPPENDIX["APPENDIXID"]."' order by ENGLISH"; 
	$resultAPPENDIXContent = mysqli_query($link, $queryAPPENDIXContent) or die(mysqli_error($link));
	while($rowAPPENDIXContent = mysqli_fetch_assoc($resultAPPENDIXContent)) {//echo "<br>".htmlspecialchars($rowAPPENDIXContent["ENGLISH"]);
		$table->addRow();
		
		if ($_GET["order"] == "ENGLISH" || $_GET["order"] == "FRENCH"){
			$textRun = $table->addCell(null, array('borderBottomSize' => 8))->addTextRun(array('alignment' => 'center'));
			$textRun->addText(htmlspecialchars($rowAPPENDIXContent[$_GET["order"]]), array('name' => 'Calibri', 'size' => $textSize + 1, 'bold' => true));
		}
		else {
			$textRun = $table->addCell(null, array('borderBottomSize' => 8))->addTextRun(array('bidi' => true, 'alignment' => 'center'));
			$textRun->addText(htmlspecialchars($rowAPPENDIXContent["ARABIC"]), array('name' => 'Arabic Typesetting', 'size' => $textSize + 6, 'bold' => true));
		}
		//$textRun = $table->addCell()->addTextRun();
		//$textRun->addText(htmlspecialchars($rowAPPENDIXContent["ENGLISH"]), array('name' => 'Calibri', 'bold' => true));
		
		if ($rowAPPENDIX["APPENDIXID"] == 3){// Display flags for contries
			$flagCell = $table->addCell(null, array('valign' => 'center', 'borderBottomSize' => 8));
			$path = "files/flags/".substr($rowAPPENDIXContent["ENGLISH"], 1).".png";
			if (file_exists($path)){
				$width = getimagesize($path)[0];		
				if ($width > 30) {
					$width = 30;
				}
				$flagCell->addImage($path, array('width' => $width));
			}
		}		

		if ($rowAPPENDIX["APPENDIXID"] == 1 
			|| $rowAPPENDIX["APPENDIXID"] == 2 
			|| $rowAPPENDIX["APPENDIXID"] == 4 
			|| $rowAPPENDIX["APPENDIXID"] == 5 
			|| $rowAPPENDIX["APPENDIXID"] == 7){ // Display only one language
			if ($_GET["order"] == "ENGLISH" || $_GET["order"] == "FRENCH"){
				//$table->addCell(null, array('borderBottomSize' => 8))->addText(htmlspecialchars($rowAPPENDIXContent[$_GET["order"]."DEFINITION"]), array('name' => 'Calibri', 'size' => 12), array('alignment' => 'both'));
				
				$text = $rowAPPENDIXContent[$_GET["order"]."DEFINITION"]; 
				$text = str_replace('<br />', "\n", $text); // Replace HTML breaks with new lines 
				$lines = explode("\n", $text);
				
				$cell = $table->addCell(null, array('borderBottomSize' => 8)); 
				foreach ($lines as $line) { 
					$cell->addText(htmlspecialchars($line), array('name' => 'Calibri', 'size' => $textSize + 1), array('alignment' => 'both')); 
					$cell->addTextBreak(0); // Add a text break (line break) to create space between paragraphs				
				}
			}
			else {
				//$table->addCell(null, array('borderBottomSize' => 8))->addText(htmlspecialchars($rowAPPENDIXContent["ARABICDEFINITION"]), array('name' => 'Arabic Typesetting', 'size' => 16), array('bidi' => true, 'alignment' => 'both'));
				
				$text = $rowAPPENDIXContent["ARABICDEFINITION"]; 
				$text = str_replace('<br />', "\n", $text); // Replace HTML breaks with new lines 
				$lines = explode("\n", $text);
				
				$cell = $table->addCell(null, array('borderBottomSize' => 8)); 
				foreach ($lines as $line) { 
					$cell->addText(htmlspecialchars($line), array('name' => 'Arabic Typesetting', 'size' => $textSize + 6), array('bidi' => true, 'alignment' => 'both')); 
					$cell->addTextBreak(0); // Add a text break (line break) to create space between paragraphs				
				}				
			}
		}
		else{
			if ($_GET["ENGLISHTERM"] == "on") {//echo ": ".$rowAPPENDIXContent["ENGLISHDEFINITION"];	
				$table->addCell(null, array('borderBottomSize' => 8))->addText(htmlspecialchars($rowAPPENDIXContent["ENGLISHDEFINITION"]), array('name' => 'Calibri', 'size' => $textSize + 1), array('alignment' => 'both'));
			}
			
			if ($_GET["FRENCHTERM"] == "on") {
				$table->addCell(null, array('borderBottomSize' => 8))->addText(htmlspecialchars($rowAPPENDIXContent["FRENCHDEFINITION"]), array('name' => 'Calibri', 'size' => $textSize + 1), array('alignment' => 'both'));
			}
			
			if ($_GET["ARABICTERM"] == "on") {
				$table->addCell(null, array('borderBottomSize' => 8))->addText(htmlspecialchars($rowAPPENDIXContent["ARABICDEFINITION"]), array('name' => 'Arabic Typesetting', 'size' => $textSize + 6), array('bidi' => true, 'alignment' => 'both'));		
			}
		}
		
		if ($rowAPPENDIX["APPENDIXID"] == 4 || $rowAPPENDIX["APPENDIXID"] == 7){// Display Photos of scientists or logos of Chatbots
			$textRun = $table->addCell(null, array('borderBottomSize' => 8))->addTextRun(array('alignment' => 'center'));
			// List of Illustrations (Attached files)
			$queryATTACHED = "	select *from ATTACHED 
								where TERMID = '".$rowAPPENDIXContent["TERMID"]."'";	
			$resultATTACHED = mysqli_query($link, $queryATTACHED) or die(mysqli_error($link));
			$totalRows = mysqli_num_rows($resultATTACHED);
			if ($totalRows > 0){
				while ($rowATTACHED = mysqli_fetch_array($resultATTACHED)){
					$extension = strtolower(pathinfo($rowATTACHED["ENGLISHLINK"], PATHINFO_EXTENSION));
					if ($extension == "jpg" || $extension == "gif" || $extension == "png" || $extension == "bmp"){
						$width = getimagesize("files/".$rowATTACHED["ENGLISHLINK"])[0];		
						if ($width > 60) {
							$width = 60;
						}
						$textRun->addImage('files/'.$rowATTACHED["ENGLISHLINK"], array('width' => $width));	
					}
				}
			}		
		}			
	}	
}
//------------------------------------------------- Fin du Contenu -----------------------------------------------------//

// Sauvegarde du document en tant que fichier OOXML
$objWriter = \PhpOffice\PhpWord\IOFactory::createWriter($phpWord, 'Word2007');
$filename = sys_get_temp_dir() . time() . ".tmp";
$objWriter->save($filename);

// Préparation de l'entête du navigateur
header("Content-type: application/vnd.ms-word");
header("Content-Disposition: attachment;Filename=Dictionary.docx");

// Chargement du fichier
readfile($filename);

// suppression du fichier sur disque
unlink($filename);
?>