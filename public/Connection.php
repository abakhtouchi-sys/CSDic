<?php
// Load parameters from XML file
$xmldata = simplexml_load_file("parameter.xml") or die("Failed to load");

foreach ($xmldata->children() as $empl) {
	$tmp = $empl->PARAMETERID;
	$$tmp = $empl->VALUE;
}
$systemName = $basicSystemName." (Copyright 2024-" . date("Y") . "), designed by Abdelghani BAKHTOUCHI"; 
 // Connect to the database
$link = mysqli_connect($hostname, $username, $password) or die("Impossible to connect");
mysqli_select_db($link, $database) or die(mysqli_error($link));
mysqli_set_charset($link, 'utf8');

// Set time zone
date_default_timezone_set('Africa/Algiers');

// Yes / No		
$yesNo = array(	"No",
				"Yes");	

// Roles of users
$role = array(
	"Administrator",
	"Operator",
	"User"
);

// 28 colors
$colors = [
    'FF0000', // Red
    '00FF00', // Lime
    '0000FF', // Blue
    'FFFF00', // Yellow
    'FF00FF', // Magenta
    '00FFFF', // Cyan
    'FFA500', // Orange
    'A52A2A', // Brown
    '808080', // Gray
    '800000', // Maroon
    '008000', // Green
    '000080', // Navy
    'FFD700', // Gold
    'FF6347', // Tomato
    '8A2BE2', // BlueViolet
    '800080', // Purple
    '4B0082', // Indigo
    '2E8B57', // SeaGreen
    '6B8E23', // OliveDrab
    'B22222', // FireBrick
    'FF1493', // DeepPink
    '4682B4', // SteelBlue
    '00CED1', // DarkTurquoise
    'FF4500', // OrangeRed
    'BDB76B', // DarkKhaki
    '8B008B', // DarkMagenta
    '556B2F', // DarkOliveGreen
    'FFA07A', // LightSalmon
];

// books number
$booksNbr = array(
	"01 - Dictionary of computer science",
	"02 - Dictionary of computer science, English – French",
	"03 - Dictionary of computer science, English – Arabic",
	"04 - Dictionary of computer science, English – French – Arabic",
	"05 - Glossary of computer science, English – French",
	"06 - Glossary of computer science, English – Arabic",
	"07 - Glossary of computer science, English – French – Arabic",
	"08 - Dictionnaire de l'informatique",
	"09 - Dictionnaire de l'informatique, Français – Anglais",
	"10 - Dictionnaire de l'informatique, Français – Arabe",
	"11 - Dictionnaire de l'informatique, Français – Anglais – Arabe",
	"12 - Glossaire informatique, Français – Anglais",
	"13 - Glossaire informatique, Français – Arabe",
	"14 - Glossaire informatique, Français – Anglais – Arabe",
	"15 - قاموس الإعلام الآلي",
	"16 - قاموس الإعلام الآلي، عربي – إنجليزي",
	"17 - قاموس الإعلام الآلي، عربي – فرنسي",
	"18 - قاموس الإعلام الآلي، عربي – فرنسي – إنجليزي ",
	"19 - معجم الإعلام الآلي، عربي – إنجليزي",
	"20 - معجم الإعلام الآلي، عربي – فرنسي",
	"21 - معجم الإعلام الآلي، عربي – فرنسي – إنجليزي "
);

// Special characters
$specialCharacters = array(
    'á' => 'A',
    'à'=> 'A',
    'â'=> 'A',
    'ä'=> 'A',
    'ã'=> 'A',
    'å'=> 'A',

    'ç'=> 'C',

    'é'=> 'E',
    'è'=> 'E',
    'ê'=> 'E',
    'ë'=> 'E',

    'í'=> 'I',
    'ì'=> 'I',
    'î'=> 'I',
    'ï'=> 'I',

    'ñ'=> 'N',

    'ó'=> 'O',
    'ò'=> 'O',
    'ô'=> 'O',
    'ö'=> 'O',
    'õ'=> 'O',
    'ø'=> 'O',
	'œ'=> 'O',

    'ú'=> 'U',
    'ù'=> 'U',
    'û'=> 'U',
    'ü'=> 'U',

    'ý'=> 'Y',
    'ÿ'=> 'Y',

    'Á'=> 'A',
    'À'=> 'A',
    'Â'=> 'A',
    'Ä'=> 'A',
    'Ã'=> 'A',
    'Å'=> 'A',

    'Ç'=> 'C',

    'É'=> 'E',
    'È'=> 'E',
    'Ê'=> 'E',
    'Ë'=> 'E',

    'Í'=> 'I',
    'Ì'=> 'I',
    'Î'=> 'I',
    'Ï'=> 'I',

    'Ñ'=> 'N',

    'Ó'=> 'O',
    'Ò'=> 'O',
    'Ô'=> 'O',
    'Ö'=> 'O',
    'Õ'=> 'O',
    'Ø'=> 'O',
	'Œ'=> 'O',

    'Ú'=> 'U',
    'Ù'=> 'U',
    'Û'=> 'U',
    'Ü'=> 'U',

    'Ý'=> 'Y'
);
// ------------------- Functions ------------------- //

function NormalizeCharForPHP($text) {
	$replacements = array(
		'á' => 'a', 'à' => 'a', 'â' => 'a', 'ä' => 'a', 'ã' => 'a', 'å' => 'a',
		'ç' => 'c',
		'é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e',
		'í' => 'i', 'ì' => 'i', 'î' => 'i', 'ï' => 'i',
		'ñ' => 'n',
		'ó' => 'o', 'ò' => 'o', 'ô' => 'o', 'ö' => 'o', 'õ' => 'o', 'ø' => 'o',
		'ú' => 'u', 'ù' => 'u', 'û' => 'u', 'ü' => 'u',
		'ý' => 'y', 'ÿ' => 'y',
		'Á' => 'A', 'À' => 'A', 'Â' => 'A', 'Ä' => 'A', 'Ã' => 'A', 'Å' => 'A',
		'Ç' => 'C',
		'É' => 'E', 'È' => 'E', 'Ê' => 'E', 'Ë' => 'E',
		'Í' => 'I', 'Ì' => 'I', 'Î' => 'I', 'Ï' => 'I',
		'Ñ' => 'N',
		'Ó' => 'O', 'Ò' => 'O', 'Ô' => 'O', 'Ö' => 'O', 'Õ' => 'O', 'Ø' => 'O',
		'Ú' => 'U', 'Ù' => 'U', 'Û' => 'U', 'Ü' => 'U',
		'Ý' => 'Y'
	);
	
	return strtr($text, $replacements);
}
// --- Check if Cross refernce exists ---//
function inCrossReference($table, $link, $value1, $value2){
	$query = "SELECT * FROM ".$table." where TERMID = '".$value1."' and ".$table." = '".$value2."'";
	$result = mysqli_query($link, $query) or die(mysqli_error($link));
	return $row = mysqli_fetch_array($result);
}

// --- Check if term exists ---//
function termExixst($TERMID, $ENGLISH, $SYNONYMOF, $firstTable, $secondTable, $link){
	if ($firstTable == $secondTable){
		$queryTest = "	select * from ".$secondTable." 
						where (	upper(REPLACE(ENGLISH, '-', '')) = '".str_replace("'", "''", str_replace("-", "", trim(preg_replace("/\s+/", " ",  strtoupper($ENGLISH)))))."'
							or 	upper(REPLACE(ENGLISH, ' ', '')) = '".str_replace("'", "''", str_replace(" ", "", trim(preg_replace("/\s+/", " ",  strtoupper($ENGLISH)))))."') 
						and SYNONYMOF = '".$SYNONYMOF."'
						and TERMID <> '".$TERMID."'";
	}
	else {
		if ($SYNONYMOF == ""){
			$queryTest = "	select * from ".$secondTable." 
							where (	upper(REPLACE(ENGLISH, '-', '')) = '".str_replace("'", "''", str_replace("-", "", trim(preg_replace("/\s+/", " ",  strtoupper($ENGLISH)))))."'
							or 	upper(REPLACE(ENGLISH, ' ', '')) = '".str_replace("'", "''", str_replace(" ", "", trim(preg_replace("/\s+/", " ",  strtoupper($ENGLISH)))))."')
							and SYNONYMOF is null"; 		
		}
		else {
			$queryTest = "	select * from ".$secondTable." 
							where (	upper(REPLACE(ENGLISH, '-', '')) = '".str_replace("'", "''", str_replace("-", "", trim(preg_replace("/\s+/", " ",  strtoupper($ENGLISH)))))."'
							or 	upper(REPLACE(ENGLISH, ' ', '')) = '".str_replace("'", "''", str_replace(" ", "", trim(preg_replace("/\s+/", " ",  strtoupper($ENGLISH)))))."')
							and SYNONYMOF = '".$SYNONYMOF."'";
		} 
	}
	$resultTest = mysqli_query($link, $queryTest);
	$rowTest = mysqli_fetch_array($resultTest);
	if (isset($rowTest[0])) return true;
	else return false;
}


// --- Check if term is qn qcronym ---//
function isAcronym($TERMID, $link){
	$queryTest = "	select * from TERM where ENGLISH in (select ENGLISHACRONYM from TERM) and TERMID = '".$TERMID."'";
	$resultTest = mysqli_query($link, $queryTest);
	$rowTest = mysqli_fetch_array($resultTest);
	if (isset($rowTest[0])) return true;
	else return false;
}
// --- Print the current term and definition ---//
function termDefinition($spaceBefore, $language, $displayChecked, $section, $row, $DEFINITION, $SYNONYMOF, $SUPERTOPICOF, $SUBTOPICOF, $SEEALSO, $COMPARETO, 
						$titleSOCALLED, $titleSYNONYM, $titleSYNONYMOF, $titleSUPERTOPICOF, $titleSUBTOPICOF, $titleSEEALSO, $titleCOMPARETO, $textSize, $link){
	// Check for SYNONYMs of this Main term
	$querySYNONYMOF = "select * from TERM where SYNONYMOF = '".$row["TERMID"]."' and ".htmlspecialchars($language)." <> '".htmlspecialchars($row[$language."ACRONYM"])."'"; 
	
	// Check for Super topic of this Main term
	$querySUPERTOPICOF = "	SELECT TERM.TERMID, ENGLISH, FRENCH, ARABIC, ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM, SYNONYMOF, ENGLISHDEFINITIONNBR, FRENCHDEFINITIONNBR, ARABICDEFINITIONNBR  FROM TERM, SUPERTOPICOF 
							where TERM.TERMID = SUPERTOPICOF.SUPERTOPICOF 
							and SUPERTOPICOF.TERMID = '".$row["TERMID"]."'";
	
	// Check for Sub topic of this Main term
	$querySUBTOPICOF = "SELECT TERM.TERMID, ENGLISH, FRENCH, ARABIC, ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM, SYNONYMOF, ENGLISHDEFINITIONNBR, FRENCHDEFINITIONNBR, ARABICDEFINITIONNBR  FROM TERM, SUPERTOPICOF 
						where TERM.TERMID = SUPERTOPICOF.TERMID 
						and SUPERTOPICOF = '".$row["TERMID"]."'";		
	
	// Check for See also of this Main term
	$querySEEALSO = "	select TERM.TERMID, ENGLISH, FRENCH, ARABIC, ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM, SYNONYMOF, ENGLISHDEFINITIONNBR, FRENCHDEFINITIONNBR, ARABICDEFINITIONNBR  from TERM, SEEALSO 
						where (TERM.TERMID = SEEALSO.SEEALSO
						and SEEALSO.TERMID = '".$row["TERMID"]."')
						or (TERM.TERMID = SEEALSO.TERMID
						and SEEALSO.SEEALSO = '".$row["TERMID"]."')";

	// Check for Compare to of this Main term
	$queryCOMPARETO = "	select TERM.TERMID, ENGLISH, FRENCH, ARABIC, ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM, SYNONYMOF, ENGLISHDEFINITIONNBR, FRENCHDEFINITIONNBR, ARABICDEFINITIONNBR  from TERM, COMPARETO 
						where (TERM.TERMID = COMPARETO.COMPARETO
						and COMPARETO.TERMID = '".$row["TERMID"]."')
						or (TERM.TERMID = COMPARETO.TERMID
						and COMPARETO.COMPARETO = '".$row["TERMID"]."')"; 	
	
	if ($language != "ARABIC"){
		$termParagraphStyle = array('alignment' => 'both', 'spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip($spaceBefore));
		$termStyle =  array('name' => 'Calibri', 'bold' => true, 'size' => $textSize);
		$definitionStyle = array('size' => $textSize);
		$crossReferenceStyle = array('italic' => true);
		$illustrationTitleStyle = array('alignment' => 'center', 'spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip($spaceBefore));
		
		$separator = ", ";
	}					
	else {
		$termParagraphStyle = array('alignment' => 'both', 'bidi' => true, 'spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip($spaceBefore));
		$termStyle =  array('name' => 'Janna LT', 'bold' => true, 'size' => $textSize + 1);
		$definitionStyle = array('name' => 'Arabic Typesetting', 'size' => $textSize + 4);
		$crossReferenceStyle = array('name' => '(A) Arslan Wessam B', 'size' => $textSize + 4);
		$illustrationTitleStyle = array('alignment' => 'center', 'bidi' => true, 'spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip($spaceBefore));
		
		$separator = "، "; 
	}
	$definitionNbrStyle = array('name' => 'Calibri', 'bold' => true, 'superScript' => true, 'size' => $textSize);
	if ($displayChecked == "on") {
		$textRun = $section->addTextRun($termParagraphStyle);

		$text = $textRun->addText(htmlspecialchars($row[$language]), $termStyle); //echo htmlspecialchars($row[$language]);
		
		if ($row[$language."DEFINITIONNBR"] > 0){
			$text = $textRun->addText($row[$language."DEFINITIONNBR"], $definitionNbrStyle);
		}		
			
		if ($DEFINITION == "on") {				
			if ($row[$language."ACRONYM"] != ""){
				$text = $textRun->addText(" (".htmlspecialchars($row[$language."ACRONYM"]).")"); //echo htmlspecialchars($row[$language."ACRONYM"]);
			}
		
			if ($row[$language."SOCALLED"] != ""){
				$text = $textRun->addText($titleSOCALLED, $crossReferenceStyle);
				$text = $textRun->addText(htmlspecialchars($row[$language."SOCALLED"]).$separator, $definitionStyle); //echo htmlspecialchars($row[$language."SOCALLED"]);
			}			
			
			if ($row["SYNONYMOF"] != 0){// synonym
				// Seek the Main term SYNONYM
				$querySYNONYMOF = "select * from TERM where TERMID = '".$row["SYNONYMOF"]."'"; 
				$resultSYNONYMOF = mysqli_query($link, $querySYNONYMOF) or die(mysqli_error($link));
				$rowSYNONYMOF = mysqli_fetch_assoc($resultSYNONYMOF);
				$text = $textRun->addText(htmlspecialchars($titleSYNONYM), $crossReferenceStyle);

				if ($rowSYNONYMOF[$language."DEFINITIONNBR"] == 0){
					$text = $textRun->addText(htmlspecialchars($rowSYNONYMOF[$language.""]).". ", $definitionStyle); //echo htmlspecialchars($rowSYNONYMOF[$language.""]);
				}
				else {
					$text = $textRun->addText(htmlspecialchars($rowSYNONYMOF[$language]));
					$text = $textRun->addText(htmlspecialchars($rowSYNONYMOF[$language."DEFINITIONNBR"]), $definitionNbrStyle);
					$text = $textRun->addText(". ");
				}
			}
			else {// Main term
				/*if (strlen($row[$language."DEFINITION"]) > 500) {//TBD: Remove this condition
					$row[$language."DEFINITION"] = substr($row[$language."DEFINITION"], 0, 500)."...";
				}*/

				if ($row[$language."DEFINITION"] != "") {
					if ($row[$language."SOCALLED"] != ""){// Bricoula just to remove the space after the separator, to be redo proprelly
						$text = $textRun->addText(htmlspecialchars(preg_replace('/<br \/>/', "\n" ,$row[$language."DEFINITION"]))." ", $definitionStyle);	
					}
					else {
						$text = $textRun->addText(" ".htmlspecialchars(preg_replace('/<br \/>/', "\n" ,$row[$language."DEFINITION"]))." ", $definitionStyle);	
					}
				}
				else {
					$text = $textRun->addText(" ", $definitionStyle);	
				}
				/*$text = " ".preg_replace('/<br \/>/', "\n", $row[$language."DEFINITION"]);	
				$lines = explode("\n", $text);
				
				foreach ($lines as $line) { 
					$textRun->addText(htmlspecialchars($line), $definitionStyle); 
					$textRun = $section->addTextRun($definitionStyle); // Add a text break (line break) to create space between paragraphs				
				}		*/					
				crossReferencePrint($SYNONYMOF, $querySYNONYMOF, $textSize, $link, $titleSYNONYMOF, $language, $textRun);
				crossReferencePrint($SUPERTOPICOF, $querySUPERTOPICOF, $textSize, $link, $titleSUPERTOPICOF, $language, $textRun);
				crossReferencePrint($SUBTOPICOF, $querySUBTOPICOF, $textSize, $link, $titleSUBTOPICOF, $language, $textRun);			
				crossReferencePrint($SEEALSO, $querySEEALSO, $textSize, $link, $titleSEEALSO, $language, $textRun);
				crossReferencePrint($COMPARETO, $queryCOMPARETO, $textSize, $link, $titleCOMPARETO, $language, $textRun);				
			}
			
			// List of Illustrations (Attached files)
			$queryATTACHED = "	select *from ATTACHED 
								where TERMID = '".$row["TERMID"]."'";	
			$resultATTACHED = mysqli_query($link, $queryATTACHED) or die(mysqli_error($link));
			$totalRows = mysqli_num_rows($resultATTACHED);
			if ($totalRows > 0){
				while ($rowATTACHED = mysqli_fetch_array($resultATTACHED)){
					if ($rowATTACHED[$language."LINK"] == ""){// If the illustration is available only in English
						$rowATTACHED[$language."LINK"] = $rowATTACHED["ENGLISHLINK"];
					}
					$extension = strtolower(pathinfo($rowATTACHED[$language."LINK"], PATHINFO_EXTENSION));
					if ($extension == "jpg" || $extension == "gif" || $extension == "png" || $extension == "bmp"){
						$width = $rowATTACHED["WIDTH"];
						
						$textRun = $section->addTextRun(array('alignment' => 'center', 'spaceBefore' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip(6), 'spaceAfter' => \PhpOffice\PhpWord\Shared\Converter::pointToTwip(6)));
						$textRun->addImage('files/'.$rowATTACHED[$language."LINK"], array('width' => $width));					
						
						if ($rowATTACHED[$language."TITLE"] != ""){
							$textRun = $section->addTextRun($illustrationTitleStyle);
							$text = $textRun->addText(htmlspecialchars($rowATTACHED[$language."TITLE"])." ", $definitionStyle);	
						}
					}
				}
			}
		}	
		else {
			if ($row[$language."SOCALLED"] != ""){
				$text = $textRun->addText(" / ".htmlspecialchars($row[$language."SOCALLED"]).$separator, $definitionStyle);	
			}					
		}
	}
}

// --- Print cross references of the current term ---//
function crossReferencePrint($displayChecked, $query, $textSize, $link, $title, $attribute, $textRun){
	$maxNbrCrossRef = 10;
	if ($attribute != "ARABIC"){
		$separator = ", ";
		$threePoints = "… ";
		$fullStop = ". ";
		$definitionStyle = array('size' => $textSize);
		$crossReferenceStyle = array('italic' => true);
	}					
	else {
		$separator = "، "; // To be solved
		$threePoints = "… ";
		$fullStop = " .";
		$definitionStyle = array('name' => 'Arabic Typesetting', 'size' => $textSize + 4);
		$crossReferenceStyle = array('name' => '(A) Arslan Wessam B', 'size' => $textSize + 4);
	}
	$definitionNbrStyle = array('name' => 'Calibri', 'superScript' => true, 'size' => $textSize);

	if ($displayChecked == "on") {
		$result = mysqli_query($link, $query) or die(mysqli_error($link));
		$totalRows = mysqli_num_rows($result);
		if ($totalRows > 0){
			$cpt = 0;
			$text = $textRun->addText($title, $crossReferenceStyle);
			while ($cpt < $maxNbrCrossRef && $row = mysqli_fetch_array($result)){
				if (!isAcronym($row["TERMID"], $link)) {// do not display acronyms
					$cpt++;
					if ($row[$attribute] <> "") {	
						$text = $textRun->addText(htmlspecialchars($row[$attribute]), $definitionStyle); //echo htmlspecialchars($row[$attribute]);
						// Display definition number if any
						if ($row[$attribute."DEFINITIONNBR"] > 0){
							$text = $textRun->addText($row[$attribute."DEFINITIONNBR"], $definitionNbrStyle);
						}
	
						// Display acronym if any
						if ($row[$attribute.'ACRONYM'] != ""){
							$text = $textRun->addText(" (".htmlspecialchars($row[$attribute."ACRONYM"]).")", $definitionStyle); //echo $row[$attribute."ACRONYM"];
						}
						// Replace the last comma by afull stop
						if ($totalRows == $cpt) {
							$text = $textRun->addText($fullStop, $definitionStyle);
						}
						else {
							$text = $textRun->addText($separator, $definitionStyle);	
						}		
					}
				}
			}
			if ($totalRows > $maxNbrCrossRef){
				$text = $textRun->addText($threePoints, $definitionStyle);
			}	
		}
	}				
}

// --- Display cross references of the current term ---//
function crossReference($displayChecked, $query, $link, $title, $attribute){
	if ($displayChecked == "on") {
		$result = mysqli_query($link, $query) or die(mysqli_error($link));
		$totalRows = mysqli_num_rows($result);
		if ($totalRows > 0){
			$referencesString = "";				
			while ($row = mysqli_fetch_array($result)){
				if ($row[$attribute] <> "") {
					if ($row[$attribute."DEFINITIONNBR"] > 0){
						$definitionNbr = " ".$row[$attribute."DEFINITIONNBR"];
					}
					else {
						$definitionNbr = "";
					}
					if ($row[$attribute.'ACRONYM'] != ""){
						$acronym = ' ('.$row[$attribute.'ACRONYM'].')';
					}
					else {
						$acronym = "";
					}		
					if ($row["ORIGIN"] == 1) { 
						$done = ' class="Success"';
					}
					else {
						$done = '';
					}			
					if ($row["SYNONYMOF"] == ""){
						$referencesString .= '<a'.$done.' href="TermDetail.php?TERMID='.$row["TERMID"].'" title="Display the detail of this term"><b>'.$row[$attribute].$definitionNbr.$acronym.'</b></a>, ';
					 }
					else {
						$referencesString .= '<a'.$done.' href="TermDetail.php?TERMID='.$row["TERMID"].'" title="Display the detail of this term">'.$row[$attribute].$definitionNbr.$acronym.'</a>, ';
					 }
				}
			}
			if ($referencesString != ""){
				echo "<br><b>".$title."</b> ".$referencesString;	
			}
		}
	}				
}

// --- Put event in log file ---//
function putInLog($link, $event, $object, $detail, $operator)
{
	// Information of the user
	$result = mysqli_query($link, "select * from PERSON where PERSONID = '" . $operator . "'");
	$row = mysqli_fetch_array($result);

	//-------- Insert event ----------//
	$requete_Insert = " insert into EVENEMENT (EVENEMENT, OBJET, DETAIL, TEMPS, PERSONID, NOMPRENOM) 
						VALUES ('" . $event . "',
								'" . $object . "',
								'" . substr($detail, 0, 255) . "',
								'" . date('Y-m-d H:i:s') . "',
								'" . $operator . "',
								'" . $row["FAMILYNAME"] . " " . $row["FIRSTNAME"] . "')";
	mysqli_query($link, $requete_Insert) or die(mysqli_error($link));
}

// --- Truncation of a string ---//
function truncate($string, $length)
{
	if (strlen($string) > $length + 5) {
		return substr($string, 0, $length) . " ...";
	} else {
		return $string;
	}
}

// --- Get the icon of an extension ---//
function getIcon($extension, $onOff)
{
	$recognized = array("pdf", "doc", "docx", "xls", "xlsx", "jpg", "gif", "png", "bmp", "zip", "rar", "mpp", "ppt", "txt", "catdrawing", "catpart", "catproduct");
	if (in_array(strtolower($extension), $recognized)) {
		return $extension . $onOff . ".png";
	} else {
		return "other.png";
	}
}

//------- Display up / down arrow according to sort --------//
function orderDirection($field, $order, $direction)
{
	if ($order == $field) {
		if (strtoupper($direction) == "ASC") { ?>
			<img src="images/downarrow.png" align="middle">
		<?php } else { ?>
			<img src="images/uparrow.png" align="middle">
	<?php }
	}
}

// Dispaly a navigation bar in the search results
function resultsNavigation($totalRows, $startRow, $maxRows, $totalPages, $pageNum, $form1, $form2, $exportExcel, $order, $direction, $spanID)
{ ?>
	<script language="javascript">
		function pageNumControle(frm, order, direction, spanID) {
			var Msg = "";
			if (document.getElementById(frm).pageNum.value == "" ||
				document.getElementById(frm).pageNum.value < 1 ||
				document.getElementById(frm).pageNum.value > parseInt(document.getElementById("totalPages" + spanID).innerHTML) ||
				isNaN(document.getElementById(frm).pageNum.value)) {
				Msg = "Le nombre de la page doit être dans [1, " + document.getElementById("totalPages" + spanID).innerHTML + "]";
			}
			if (Msg != "") {
				alert(Msg);
			} else {
				goDisplayTable('pageNum', document.getElementById(frm).pageNum.value, order, direction, spanID);
			}
		}
	</script>
	<table width="100%" border="1" align="center">
		<tr>
			<td align="center">
				( <b><?php echo min(($startRow), $totalRows) ?></b> to <b><?php echo min($startRow + $maxRows - 1, $totalRows) ?></b> ) / <b><?php echo $totalRows ?></b>

			</td>
			<td align="center">Page <b><?php echo ($pageNum + 1); ?></b> / <b id="totalPages<?php echo $spanID; ?>"><?php echo ($totalPages + 1); ?></b></td>
			<td width="100" align="center">
				<form id="<?php echo $form1; ?>" name="<?php echo $form1; ?>" method="POST" action="">
					<select name="maxRows" class="TextBox" onChange="goDisplayTable('maxRows', document.getElementById('<?php echo $form1; ?>').maxRows.value, '<?php echo $order; ?>', '<?php echo $direction; ?>', '<?php echo $spanID; ?>');">
						<option value="10" <?Php if ($maxRows == 10) echo "selected"; ?>>10</option>
						<option value="20" <?Php if ($maxRows == 20) echo "selected"; ?>>20</option>
						<option value="50" <?Php if ($maxRows == 50) echo "selected"; ?>>50</option>
						<option value="80" <?Php if ($maxRows == 80) echo "selected"; ?>>80</option>
						<option value="100" <?Php if ($maxRows == 100) echo "selected"; ?>>100</option>
					</select> 
					by page 
				</form>
			</td>
			<td width="100" align="center">Export &nbsp;<a href="ExportExcel.php?<?Php echo $exportExcel; ?>"><img src="images/xls.png"></a> &nbsp;
			<a href="ExportWord.php?ENGLISHTERM=<?php echo $_POST["ENGLISHTERM"];?>&FRENCHTERM=<?php echo $_POST["FRENCHTERM"];?>&ARABICTERM=<?php echo $_POST["ARABICTERM"];?>
			&ENGLISHDEFINITION=<?php echo $_POST["ENGLISHDEFINITION"];?>&FRENCHDEFINITION=<?php echo $_POST["FRENCHDEFINITION"];?>&ARABICDEFINITION=<?php echo $_POST["ARABICDEFINITION"];?>
			&ENGLISHSYNONYMOF=<?php echo $_POST["ENGLISHSYNONYMOF"];?>&FRENCHSYNONYMOF=<?php echo $_POST["FRENCHSYNONYMOF"];?>&ARABICSYNONYMOF=<?php echo $_POST["ARABICSYNONYMOF"];?>
			&ENGLISHSUPERTOPICOF=<?php echo $_POST["ENGLISHSUPERTOPICOF"];?>&FRENCHSUPERTOPICOF=<?php echo $_POST["FRENCHSUPERTOPICOF"];?>&ARABICSUPERTOPICOF=<?php echo $_POST["ARABICSUPERTOPICOF"];?>
			&ENGLISHSUBTOPICOF=<?php echo $_POST["ENGLISHSUBTOPICOF"];?>&FRENCHSUBTOPICOF=<?php echo $_POST["FRENCHSUBTOPICOF"];?>&ARABICSUBTOPICOF=<?php echo $_POST["ARABICSUBTOPICOF"];?>
			&ENGLISHSEEALSO=<?php echo $_POST["ENGLISHSEEALSO"];?>&FRENCHSEEALSO=<?php echo $_POST["FRENCHSEEALSO"];?>&ARABICSEEALSO=<?php echo $_POST["ARABICSEEALSO"];?>
			&ENGLISHCOMPARETO=<?php echo $_POST["ENGLISHCOMPARETO"];?>&FRENCHCOMPARETO=<?php echo $_POST["FRENCHCOMPARETO"];?>&ARABICCOMPARETO=<?php echo $_POST["ARABICCOMPARETO"];?>&order=<?php echo $_POST["order"];?>"><img src="images/doc.png"></a></td>
			<td width="100" align="center">
				<form id="<?php echo $form2; ?>" name="<?php echo $form2; ?>" method="POST" action="">
					<input type="hidden" name="maxRows" value="<?php echo $maxRows; ?>">
					<input name="pageNum" type="text" class="TextBox" value="<?php echo $pageNum + 1; ?>" size="2">
					<input type="button" value="GO" onClick="pageNumControle('<?php echo $form2; ?>', '<?php echo $order; ?>', '<?php echo $direction; ?>', '<?php echo $spanID; ?>')">
				</form>
			</td>
			<td width="330">
				<table border="0" align="right">
					<tr>
						<td width="80" align="center">
							<?php if ($pageNum > 0) { // Show if not first page 
							?>
								<a href="javascript:goDisplayTable('pageNum', 1, '<?php echo $order; ?>', '<?php echo $direction; ?>', '<?php echo $spanID; ?>');"><img src="images/First.png" width="20" height="20" border="0" align="middle">First</a><?php } // Show if not first page 
																																																															?>
						</td>
						<td width="80" align="center">
							<?php if ($pageNum > 0) { // Show if not first page 
							?>
								<a href="javascript:goDisplayTable('pageNum', '<?php echo max(0, $pageNum); ?>', '<?php echo $order; ?>', '<?php echo $direction; ?>', '<?php echo $spanID; ?>');"><img src="images/leftarrow.png" width="20" height="20" border="0" align="middle">Previous</a>
							<?php } // Show if not first page 
							?>
						</td>
						<td width="80" align="center">
							<?php if ($pageNum < $totalPages) { // Show if not last page 
							?>
								<a href="javascript:goDisplayTable('pageNum', '<?php echo min($totalPages + 1, $pageNum + 2); ?>', '<?php echo $order; ?>', '<?php echo $direction; ?>', '<?php echo $spanID; ?>');">Next<img src="images/rightarrow.png" width="20" height="20" border="0" align="middle"></a>
							<?php } // Show if not last page 
							?>
						</td>
						<td width="80" align="center">
							<?php if ($pageNum < $totalPages) { // Show if not last page 
							?>
								<a href="javascript:goDisplayTable('pageNum', '<?php echo ($totalPages + 1); ?>', '<?php echo $order; ?>', '<?php echo $direction; ?>', '<?php echo $spanID; ?>');">Last<img src="images/Last.png" width="20" height="20" border="0" align="middle"></a>
							<?php } // Show if not last page 
							?>
						</td>
					</tr>
				</table>
			</td>
		</tr>
	</table>
<?php } ?>

<?php
// Display a table
function displayTable($link, $query, $page, $param1, $value1, $param2, $delete, $folder, $order, $direction, $spanID, $maxRows, $pageNum)
{ ?>
	<script type="text/javascript" language="javascript">
		function getXhr() {
			var xhr = null;
			if (window.XMLHttpRequest) { // Firefox et autres
				xhr = new XMLHttpRequest();
			} else if (window.ActiveXObject) { // Internet Explorer 
				try {
					xhr = new ActiveXObject("Msxml2.XMLHTTP");
				} catch (e) {
					xhr = new ActiveXObject("Microsoft.XMLHTTP");
				}
			} else { // XMLHttpRequest non supporté par le navigateur 
				alert("Votre navigateur ne supporte pas les objets XMLHTTPRequest...");
				xhr = false;
			}
			return xhr;
		}

		function goDisplayTable(action, value, order, direction, spanID) {
			var xhr = getXhr();
			xhr.onreadystatechange = function() {
				if (xhr.readyState == 4 && xhr.status == 200) {
					document.getElementById('displayTable' + spanID).innerHTML = xhr.responseText;
				}
			}

			xhr.open("POST", "displayTable.php", true);
			xhr.setRequestHeader('Content-Type', 'multipart/form-data');

			var formData = new FormData();

			formData.append("spanID", spanID);
			formData.append("order", order);
			formData.append("direction", direction);

			formData.append("maxRows", document.getElementById('maxRows' + spanID).innerHTML);
			formData.append("delete", document.getElementById('delete' + spanID).innerHTML);
			formData.append("page", document.getElementById('page' + spanID).innerHTML);
			formData.append("param1", document.getElementById('param1' + spanID).innerHTML);
			formData.append("value1", document.getElementById('value1' + spanID).innerHTML);
			formData.append("param2", document.getElementById('param2' + spanID).innerHTML);
			formData.append("folder", document.getElementById('folder' + spanID).innerHTML);

			formData.append("pageNum", 0);

			if (action == "maxRows") { // Display maxRows lines
				formData.append("action", "maxRows");
				formData.append("maxRows", value);
			} else {
				if (action == "pageNum") {
					formData.append("action", "pageNum");
					formData.append("pageNum", value);
				} else {
					if (action == "sort") {
						formData.append("action", "sort");

						if (direction == "DESC") {
							var inverseDirection = "ASC";
						} else {
							var inverseDirection = "DESC";
						}
						formData.append("direction", inverseDirection);
					}
				}
			}
			xhr.send(formData);
		}
	</script>
	<?php
	$result = mysqli_query($link, $query) or die(mysqli_error($link));
	//$num_rows = mysqli_num_rows($result);
	$totalRows = mysqli_num_rows($result);
	if ($totalRows > 0) {
		//------- Save the query in session --------//
		$_SESSION["requette" . $spanID] = $query;

		if ($pageNum > 0) {
			$pageNum = $pageNum - 1;
		}
		$startRow = $pageNum * $maxRows + 1;
		$endRow = $pageNum * $maxRows + $maxRows;

		//------- calculate the nombre of pages ---------------------//	
		$totalPages = ceil($totalRows / $maxRows) - 1;

		$inverseDirection = "ASC";
		if ($order != "") {
			if (strtoupper($direction) == "DESC") {
				$inverseDirection = "ASC";
			} else {
				$inverseDirection = "DESC";
			}
			$query .= " order by " . $order . " " . $direction;
		}

		$query = $query . " LIMIT " . max(0, ($startRow - 1)) . ", " . $maxRows;

		$result = mysqli_query($link, $query) or die(mysqli_error($link));
	?>
		<span id="displayTable<?php echo $spanID; ?>">
			<span id="maxRows<?php echo $spanID; ?>" style="display:none"><?php echo $maxRows; ?></span>
			<span id="spanID<?php echo $spanID; ?>" style="display:none"><?php echo $spanID; ?></span>
			<span id="delete<?php echo $spanID; ?>" style="display:none"><?php echo $delete; ?></span>
			<span id="order<?php echo $spanID; ?>" style="display:none"><?php echo $order; ?></span>
			<span id="direction<?php echo $spanID; ?>" style="display:none"><?php echo $direction; ?></span>
			<span id="page<?php echo $spanID; ?>" style="display:none"><?php echo $page; ?></span>
			<span id="param1<?php echo $spanID; ?>" style="display:none"><?php echo $param1; ?></span>
			<span id="value1<?php echo $spanID; ?>" style="display:none"><?php echo $value1; ?></span>
			<span id="param2<?php echo $spanID; ?>" style="display:none"><?php echo $param2; ?></span>
			<span id="folder<?php echo $spanID; ?>" style="display:none"><?php echo $folder; ?></span>
			<?php
			if ($totalRows > 10) {
				resultsNavigation($totalRows, $startRow, $maxRows, $totalPages, $pageNum, 'formmaxRows' . $spanID, 'formpageNum' . $spanID, 'Tableau=' . $spanID, $order, $direction, $spanID);
			} ?>
			<table width="100%" border="1" align="center" cellpadding="2" cellspacing="1" bordercolor="#C6D6F4" id="<?php echo $param2; ?>">
				<tr bgcolor="#FFFFFF">
					<th>N°</th>
					<?php for ($i = 1; $i < mysqli_num_fields($result); $i++) { ?>
						<th>
							<a href="javascript:goDisplayTable('sort','','<?php echo mysqli_fetch_field_direct($result, $i)->name; ?>','<?php echo $direction; ?>', '<?php echo $spanID; ?>');"><?php echo mysqli_fetch_field_direct($result, $i)->name; ?></a>
							<?php orderDirection(mysqli_fetch_field_direct($result, $i)->name, $order, $direction); ?>
						</th>
					<?php  } ?>
					<?php if ($delete != "") { ?>
						<th width="30">&nbsp;</th>
					<?php  } ?>
				</tr>
				<?php
				$cpt = min(($startRow), $totalRows) - 1;
				while ($row = mysqli_fetch_array($result)) {
					$cpt++;
					if ($cpt % 2 == 0) {
						$color = "#EAF0FB";
					} else {
						$color = "#D2DFF7";
					}
				?>
					<tr bgcolor="<?php echo $color; ?>" height="30" onMouseOver="this.style.background='#B8CCF1'" onMouseOut="this.style.background='<?php echo $color; ?>'">
						<td align="center" scope="col" width="30"><strong><?php echo ($cpt); ?></strong></td>
						<?php for ($i = 1; $i < mysqli_num_fields($result); $i++) { ?>
							<?php
							if (mysqli_fetch_field_direct($result, $i)->name == "Download") {
								$temp = explode('.', $row["Download"]);
								$extension  = array_pop($temp);  
							?>
								<td align="center" scope="col" width="30">
									<!--a href="Download.php?<?php echo $param2 . "=" . $row[$param2]; ?>&file=<?php echo htmlentities(__DIR__ ."\\files\\".urlencode($row[mysqli_fetch_field_direct($result, $i)->name])); ?>"><img src="images/<?php echo getIcon($extension, ""); ?>" border="0" title="Open/download this file"></a-->
									<a target="_blank" href="<?php echo "files\\".$row[mysqli_fetch_field_direct($result, $i)->name]; ?>"><img src="images/<?php echo getIcon($extension, ""); ?>" border="0" title="Open/download this file"></a>
								</td>
							<?php } elseif (mysqli_fetch_field_direct($result, $i)->type == "date") { ?>
								<td align="center">
									<?php
									if ($row[mysqli_fetch_field_direct($result, $i)->name] != "" && $row[mysqli_fetch_field_direct($result, $i)->name] != "0000-00-00") {
										echo date("d/m/Y", strtotime($row[mysqli_fetch_field_direct($result, $i)->name]));
									}
									?>
								</td>
							<?php } elseif (mysqli_fetch_field_direct($result, $i)->name == "Référence") { ?>
								<td align="center">
									<a href="<?php echo $folder; ?>?<?php echo $param2 . "=" . $row[$param2]; ?>"><?php echo $row[mysqli_fetch_field_direct($result, $i)->name]; ?></a>
								</td>
							<?php } else { ?>
								<td align="center" title="<?php if (strlen($row[mysqli_fetch_field_direct($result, $i)->name]) > 30) echo $row[mysqli_fetch_field_direct($result, $i)->name]; ?>">
									<?php echo truncate($row[mysqli_fetch_field_direct($result, $i)->name], 30); ?>
								</td>
							<?php  } ?>

						<?php  } ?>
						<?php if ($delete != "") {
							if ($delete == 1) { // AJAX
						?>
								<td align="center" scope="col"><img src="images/drop.png" width="40" height="40" border="0" style="cursor: pointer;" title="Delete this line" onClick="if(confirm('Are you sure you want to delete this line ?'))goAction('<?php echo $value1; ?>', '<?php echo $row[$param2]; ?>')"></td>
							<?php  } else { // Reload the page
							?>
								<td align="center" scope="col"> <a href="<?php echo $page . "?" . 
								$param1 . "=" . 
								$value1 . "&" . 
								$param2 . "=" . 
								$row[$param2]; ?>
								&Delete=<?php echo $delete; ?>
								&Edit=1"><img src="images/drop.png" width="40" height="40" border="0" title="Delete this line" onclick="return confirm('Are you sure you want to delete this line ?');"></a> </td>
						<?php  }
						} ?>
					</tr>
				<?php } ?>
			</table>
		</span>
<?php  }
	return $totalRows;
}
?>