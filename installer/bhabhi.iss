; Get Away (Bhabhi) - Windows installer
; Built with Inno Setup 6. Non-admin install per user by default, admin elevation optional.

#define AppName "Get Away - Bhabhi"
#define AppShortName "GetAwayBhabhi"
#define AppVersion "1.0.0"
#define AppPublisher "notknowngamerz"
#define AppExe "Get Away - Bhabhi.exe"
; Payload produced by `npm run electron:build` (electron-builder output).
#define SourceDir "..\release\win-unpacked"
#define OutputFolder "..\release"
#define AssetDir "assets"

[Setup]
AppId={{8A6B1E3C-5F74-4B8E-9C21-7DF3B61A2C90}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
AppPublisher={#AppPublisher}
VersionInfoVersion=1.0.0.0
VersionInfoCompany={#AppPublisher}
VersionInfoDescription={#AppName} Setup
VersionInfoProductName={#AppName}
VersionInfoProductVersion={#AppVersion}
DefaultDirName={autopf}\{#AppName}
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
UninstallDisplayName={#AppName}
UninstallDisplayIcon={app}\{#AppExe}
LicenseFile=license.txt
OutputDir={#OutputFolder}
OutputBaseFilename=GetAway-Bhabhi-Setup-{#AppVersion}
SetupIconFile={#AssetDir}\app.ico
WizardStyle=modern dark
WizardImageFile={#AssetDir}\wizard-large-100.bmp,{#AssetDir}\wizard-large-125.bmp,{#AssetDir}\wizard-large-150.bmp,{#AssetDir}\wizard-large-175.bmp,{#AssetDir}\wizard-large-200.bmp
WizardSmallImageFile={#AssetDir}\wizard-small-100.bmp,{#AssetDir}\wizard-small-125.bmp,{#AssetDir}\wizard-small-150.bmp,{#AssetDir}\wizard-small-175.bmp,{#AssetDir}\wizard-small-200.bmp
WizardImageStretch=yes
WizardImageBackColor=#0B1712
WizardSmallImageBackColor=#0B1712
Compression=lzma2/ultra64
SolidCompression=yes
LZMAUseSeparateProcess=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0.17763
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
CloseApplications=yes
RestartApplications=no
AllowNoIcons=yes
ShowLanguageDialog=no
AppMutex=GetAwayBhabhi.SingleInstance
SetupLogging=yes
ChangesAssociations=no

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: checkedonce
Name: "launchgame"; Description: "Play now"; GroupDescription: "After install:"; Flags: checkedonce

[Files]
Source: "{#SourceDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "{#AssetDir}\app.ico"; DestDir: "{app}"; DestName: "app.ico"; Flags: ignoreversion
Source: "README-INSTALL.txt"; DestDir: "{app}"; Flags: ignoreversion isreadme

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppExe}"; WorkingDir: "{app}"; IconFilename: "{app}\app.ico"; Comment: "Play Get Away (Bhabhi)"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExe}"; WorkingDir: "{app}"; IconFilename: "{app}\app.ico"; Tasks: desktopicon; Comment: "Play Get Away (Bhabhi)"

[Run]
Filename: "{app}\{#AppExe}"; Description: "Play {#AppName}"; Flags: nowait postinstall skipifsilent runasoriginaluser; Tasks: launchgame

[UninstallDelete]
Type: filesandordirs; Name: "{app}\locales"
Type: filesandordirs; Name: "{app}\resources"

[Code]
procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var
  DataDir: string;
begin
  if CurUninstallStep = usPostUninstall then
  begin
    DataDir := ExpandConstant('{userappdata}\get-away-bhabhi');
    if DirExists(DataDir) then
    begin
      if MsgBox('Also remove your saved stats and preferences?' + #13#10 +
                DataDir, mbConfirmation, MB_YESNO or MB_DEFBUTTON2) = IDYES then
        DelTree(DataDir, True, True, True);
    end;
  end;
end;
