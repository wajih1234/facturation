Set fso = CreateObject("Scripting.FileSystemObject")
dossier = fso.GetParentFolderName(WScript.ScriptFullName)

Set shell = CreateObject("WScript.Shell")
bureau = shell.SpecialFolders("Desktop")

Set raccourci = shell.CreateShortcut(bureau & "\Facturation.lnk")
raccourci.TargetPath = dossier & "\lancer-cache.vbs"
raccourci.WorkingDirectory = dossier
raccourci.IconLocation = dossier & "\facturation.ico"
raccourci.Description = "Lancer Facturation"
raccourci.Save

MsgBox "Raccourci créé sur le Bureau."