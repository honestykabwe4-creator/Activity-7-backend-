INSERT INTO records (title, category, description, status)
SELECT seed.title, seed.category, seed.description, seed.status
FROM (VALUES
 ('Unable to connect to campus Wi-Fi','Network','My laptop detects the campus network but cannot connect to the internet.','Pending'),
 ('Install required programming software','Software','Please assist with installing the approved programming tools in the computer laboratory.','In progress'),
 ('Laboratory computer will not start','Hardware','The desktop computer at workstation 04 does not power on.','Pending'),
 ('Email application keeps closing','Software','The email application closes unexpectedly whenever I try to open an attachment.','Completed'),
 ('Slow internet in the computer laboratory','Network','Internet access is very slow in the laboratory, especially during afternoon lessons.','Pending'),
 ('Keyboard keys are not responding','Hardware','Several keys on the keyboard at workstation 12 are not responding.','In progress'),
 ('Request access to shared network printer','Network','Please configure my computer so I can print using the shared departmental printer.','Completed'),
 ('Update antivirus software','Software','The antivirus application reports that its definitions are out of date.','Pending')
) AS seed(title, category, description, status)
WHERE NOT EXISTS (SELECT 1 FROM records);
