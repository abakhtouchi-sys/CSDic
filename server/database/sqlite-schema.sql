-- SQLite compatible schema based on dictionary-Sheme.sql

-- --------------------------------------------------------
-- Table `appendix`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `appendix` (
  `APPENDIXID` INTEGER PRIMARY KEY,
  `ENGLISHAPPENDIX` TEXT NOT NULL,
  `FRENCHAPPENDIX` TEXT NOT NULL,
  `ARABICAPPENDIX` TEXT NOT NULL,
  `APPENDIXORDER` INTEGER NOT NULL
);

-- --------------------------------------------------------
-- Table `attached`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `attached` (
  `ATTACHEDID` INTEGER PRIMARY KEY AUTOINCREMENT,
  `ENGLISHTITLE` TEXT DEFAULT NULL,
  `FRENCHTITLE` TEXT DEFAULT NULL,
  `ARABICTITLE` TEXT DEFAULT NULL,
  `ENGLISHLINK` TEXT NOT NULL,
  `FRENCHLINK` TEXT DEFAULT NULL,
  `ARABICLINK` TEXT DEFAULT NULL,
  `WIDTH` INTEGER NOT NULL,
  `TERMID` INTEGER NOT NULL,
  `TIME` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `PERSONID` TEXT NOT NULL DEFAULT 'ADMIN'
);

-- --------------------------------------------------------
-- Table `compareto`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `compareto` (
  `TERMID` INTEGER NOT NULL,
  `COMPARETO` INTEGER NOT NULL,
  PRIMARY KEY (`TERMID`, `COMPARETO`)
);

-- --------------------------------------------------------
-- Table `seealso`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `seealso` (
  `TERMID` INTEGER NOT NULL,
  `SEEALSO` INTEGER NOT NULL,
  PRIMARY KEY (`TERMID`, `SEEALSO`)
);

-- --------------------------------------------------------
-- Table `supertopicof`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `supertopicof` (
  `TERMID` INTEGER NOT NULL,
  `SUPERTOPICOF` INTEGER NOT NULL,
  PRIMARY KEY (`TERMID`, `SUPERTOPICOF`)
);

-- --------------------------------------------------------
-- Table `term`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `term` (
  `TERMID` INTEGER PRIMARY KEY AUTOINCREMENT,
  `ENGLISH` TEXT DEFAULT NULL,
  `FRENCH` TEXT DEFAULT NULL,
  `ARABIC` TEXT DEFAULT NULL,
  `ENGLISHSOCALLED` TEXT DEFAULT NULL,
  `FRENCHSOCALLED` TEXT DEFAULT NULL,
  `ARABICSOCALLED` TEXT DEFAULT NULL,
  `ENGLISHDEFINITION` TEXT,
  `FRENCHDEFINITION` TEXT,
  `ARABICDEFINITION` TEXT,
  `SYNONYMOF` INTEGER DEFAULT NULL,
  `ENGLISHACRONYM` TEXT DEFAULT NULL,
  `FRENCHACRONYM` TEXT DEFAULT NULL,
  `ARABICACRONYM` TEXT DEFAULT NULL,
  `ENGLISHDEFINITIONNBR` INTEGER NOT NULL DEFAULT 0,
  `FRENCHDEFINITIONNBR` INTEGER NOT NULL DEFAULT 0,
  `ARABICDEFINITIONNBR` INTEGER NOT NULL DEFAULT 0,
  `APPENDIXID` INTEGER NOT NULL DEFAULT 0,
  `ORIGIN` TEXT DEFAULT NULL,
  `REFERENCE` TEXT DEFAULT NULL,
  `DELETED` INTEGER NOT NULL DEFAULT 0,
  `LASTUPDATE` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `PERSONID` TEXT NOT NULL DEFAULT 'ADMIN'
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS `idx_term_appendix` ON `term` (`APPENDIXID`);
CREATE INDEX IF NOT EXISTS `idx_attached_term` ON `attached` (`TERMID`);
