# Change Log

Since CaSS 1.7, the editor ships inside CaSS releases; each section below names the CaSS release that carries the changes. CaSS's own CHANGELOG.md has the server changes.

## CaSS 1.7.17 (2026-11-18)

**Fixed bugs:**

- Pages wait for the server handshake ("Connecting...") before showing, so pages show the right edit controls after a deep link or reload [\#1443](https://github.com/cassproject/cass-editor/pull/1443)

**Other changes:**

- Vite 8 (with vite-plugin-node-polyfills updated for it)
- GitHub Pages builds are published only when the end-to-end suite passes; publish jobs get `contents: write` only where they need it
- Weekly and manual dependency-update workflows
- Updated libraries

## CaSS 1.7.14 to 1.7.16

No editor changes; these releases carry the editor from CaSS 1.7.13.

## CaSS 1.7.13 (2026-10-19)

**Implemented enhancements:**

- Recognized For Industry (`ceterms:recognizedForIndustry`) on frameworks and competencies [\#1426](https://github.com/cassproject/cass-editor/issues/1426)
- Playwright end-to-end suite covering TEST-CASES.md (`e2e/`); known bugs it found are listed in `e2e/FINDINGS.md`

**Fixed bugs:**

- A CSV ending with a line break (as spreadsheet programs save them) failed to import; empty rows are now ignored [\#1428](https://github.com/cassproject/cass-editor/issues/1428)
- Dependencies with known vulnerabilities updated [\#1430](https://github.com/cassproject/cass-editor/issues/1430)
- Deleting any object made every other open editor throw
- Menu items such as directory New → Framework/Resource, directory breadcrumbs, comment "edit", the timeline competency link and the Import breadcrumb also navigated to the Welcome page
- Scrolling to an item threw in current browsers (File Import "Import", saving an invalid configuration, configuration section links, "done" on a new concept or level)
- RDF Quads, RDF+XML and Turtle exports contained "undefined"
- Cancelling an import left the previous CSV's columns in the mapping
- Removing a badge was not saved
- Launching a plugin from the side navigation threw, and the plugin page's heading never showed
- "Configuration matches default" was ignored in directories
- Timeline entries never showed the subject area
- Opening Filter & sort before the schema loaded threw
- Deleting a directory threw
- Confirming a competency delete before its usage counts loaded threw
- The configuration list showed only the first page (about 50)
- A concept-scheme highlight deep link did nothing
- SonarCloud security and reliability findings resolved, including in the CSV import

## [Unreleased](https://github.com/cassproject/cass-editor/tree/HEAD)

[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.2.9...HEAD)

**Implemented enhancements:**
- Improved copy framework process and usability.

**Fixed bugs:**

- Framework that forks and merges loses children [\#576](https://github.com/cassproject/cass-editor/issues/576)

**Closed issues:**

- Private frameworks show up in search but concept schemes do not [\#571](https://github.com/cassproject/cass-editor/issues/571)

## [1.2.9](https://github.com/cassproject/cass-editor/tree/1.2.9) (2019-05-17)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.2.8...1.2.9)

**Fixed bugs:**

- New competencies that are nested \(not at the top level\) in a private framework don't seem to be made un-private when private is unchecked. [\#502](https://github.com/cassproject/cass-editor/issues/502)

## [1.2.8](https://github.com/cassproject/cass-editor/tree/1.2.8) (2019-05-10)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.2.7...1.2.8)

**Implemented enhancements:**

- Can a post message be added to the end of an import to notify the publisher of a successful upload [\#522](https://github.com/cassproject/cass-editor/issues/522)

**Fixed bugs:**

- Where a non-registry URL was entered for a competency framework, it is exported as exactAlignment and should be as source [\#567](https://github.com/cassproject/cass-editor/issues/567)
- Concept schemes still not sorting properly in the tree [\#566](https://github.com/cassproject/cass-editor/issues/566)
- On attempt to approve a framework, getting: Object not found or you did not supply sufficient permissions to access the object. [\#563](https://github.com/cassproject/cass-editor/issues/563)
- Concept scheme of External Input exports with extra purl Uris in skos:hasTopConcept [\#552](https://github.com/cassproject/cass-editor/issues/552)
- RelatedMatch is being exported as a object, or list of objects, and should be a list of strings [\#543](https://github.com/cassproject/cass-editor/issues/543)
- Newly created frameworks don't show up in the framework list unless the page is refreshed [\#535](https://github.com/cassproject/cass-editor/issues/535)
- In the export, Date created is missing from older frameworks and concept schemes [\#534](https://github.com/cassproject/cass-editor/issues/534)
- Can't drag and drop! [\#503](https://github.com/cassproject/cass-editor/issues/503)

**Closed issues:**

- Check for owner while searching for autocomplete competencies when show=mine [\#575](https://github.com/cassproject/cass-editor/issues/575)
- Global Collapse and Expand for Concepts [\#573](https://github.com/cassproject/cass-editor/issues/573)
- Decryption no longer working [\#570](https://github.com/cassproject/cass-editor/issues/570)
- Remove \(but do not delete\) button [\#569](https://github.com/cassproject/cass-editor/issues/569)
- Property labeled "Level" in Competencies should be renamed [\#565](https://github.com/cassproject/cass-editor/issues/565)
- Keyboard icon should change to save icon for second click [\#561](https://github.com/cassproject/cass-editor/issues/561)
- Subcompetencies not indented in tree [\#525](https://github.com/cassproject/cass-editor/issues/525)
- Accessibility of ceterms concept schemes to CASS editor. [\#104](https://github.com/cassproject/cass-editor/issues/104)

## [1.2.7](https://github.com/cassproject/cass-editor/tree/1.2.7) (2019-04-26)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.2.6...1.2.7)

**Closed issues:**

- Ability to type or copy/paste a URL when adding concepts [\#557](https://github.com/cassproject/cass-editor/issues/557)

## [1.2.6](https://github.com/cassproject/cass-editor/tree/1.2.6) (2019-04-24)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.2.5...1.2.6)

## [1.2.5](https://github.com/cassproject/cass-editor/tree/1.2.5) (2019-04-24)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.2.4...1.2.5)

**Fixed bugs:**

- Empty data fields appearing under the in language field for frameworks [\#564](https://github.com/cassproject/cass-editor/issues/564)
- Selecting a concept for competency framework fails [\#562](https://github.com/cassproject/cass-editor/issues/562)
- Incorrect URL for publication status type [\#555](https://github.com/cassproject/cass-editor/issues/555)
- Highlight name text when new competency/concept created [\#549](https://github.com/cassproject/cass-editor/issues/549)
- Error saving matches to concepts [\#538](https://github.com/cassproject/cass-editor/issues/538)

**Closed issues:**

- When selecting competencies or concepts in the selector, clear selection. [\#560](https://github.com/cassproject/cass-editor/issues/560)
- When selecting competencies from a different framework, should not start from the search screen every time. [\#559](https://github.com/cassproject/cass-editor/issues/559)
- After entering several concepts in a row, \(sometimes\) the save buttons get hidden [\#556](https://github.com/cassproject/cass-editor/issues/556)
- Inter-framework alignment properties still don't support direct entry [\#554](https://github.com/cassproject/cass-editor/issues/554)
- Competency editor has no up/down arrows [\#550](https://github.com/cassproject/cass-editor/issues/550)

## [1.2.4](https://github.com/cassproject/cass-editor/tree/1.2.4) (2019-04-19)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.2.3...1.2.4)

## [1.2.3](https://github.com/cassproject/cass-editor/tree/1.2.3) (2019-04-15)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.2.2...1.2.3)

## [1.2.2](https://github.com/cassproject/cass-editor/tree/1.2.2) (2019-04-15)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.2.1...1.2.2)

## [1.2.1](https://github.com/cassproject/cass-editor/tree/1.2.1) (2019-04-15)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.2.0...1.2.1)

## [1.2.0](https://github.com/cassproject/cass-editor/tree/1.2.0) (2019-04-12)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.1.2...1.2.0)

**Implemented enhancements:**

- Need concept export of entire scheme and graph. [\#77](https://github.com/cassproject/cass-editor/issues/77)

**Fixed bugs:**

- No option to add or select a Broader or Narrower concept [\#544](https://github.com/cassproject/cass-editor/issues/544)
- Concept Matches cannot be deleted [\#537](https://github.com/cassproject/cass-editor/issues/537)
- Possible to duplicate concepts when making a concept scheme private [\#536](https://github.com/cassproject/cass-editor/issues/536)

**Closed issues:**

- In Language field is not appearing for concepts [\#542](https://github.com/cassproject/cass-editor/issues/542)
- Errors when trying to import something someone else has imported [\#540](https://github.com/cassproject/cass-editor/issues/540)
- Error on download of competency framework [\#539](https://github.com/cassproject/cass-editor/issues/539)
- Concepts should not have relations field [\#531](https://github.com/cassproject/cass-editor/issues/531)
- Privacy changes are changing ids on ctitest [\#524](https://github.com/cassproject/cass-editor/issues/524)
- Concept Scheme Export as SKOS \(Json-LD\) requires some changes [\#513](https://github.com/cassproject/cass-editor/issues/513)

## [1.1.2](https://github.com/cassproject/cass-editor/tree/1.1.2) (2019-03-27)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.1.1...1.1.2)

**Fixed bugs:**

- CSV Import Error [\#532](https://github.com/cassproject/cass-editor/issues/532)
- Concepts disappear when dragging and dropping a parent under a child [\#518](https://github.com/cassproject/cass-editor/issues/518)
- ExactAlignment is being exported as a single string, needs to be a list [\#515](https://github.com/cassproject/cass-editor/issues/515)

**Closed issues:**

- Display an error message if user tries to import concept scheme into competency editor & vice versa [\#530](https://github.com/cassproject/cass-editor/issues/530)
- newObjectEndpoint, and default property initialization \(organization, etc\) need to work on Concepts / Schemes. [\#529](https://github.com/cassproject/cass-editor/issues/529)
- Checking/unchecking private on ctitest doesn't work the first time [\#528](https://github.com/cassproject/cass-editor/issues/528)
- Searching for data fields that open the concept scheme editor causes panel overlap issues [\#520](https://github.com/cassproject/cass-editor/issues/520)
- A deleted framework or concept scheme needs to be removed from the list of frameworks/schemes. [\#508](https://github.com/cassproject/cass-editor/issues/508)

## [1.1.1](https://github.com/cassproject/cass-editor/tree/1.1.1) (2019-03-22)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.1.0...1.1.1)

**Implemented enhancements:**

- Should have a toggle that makes a framework public or private. [\#484](https://github.com/cassproject/cass-editor/issues/484)

**Fixed bugs:**

- Add button not present when looking for concept related data fields to add to framework [\#521](https://github.com/cassproject/cass-editor/issues/521)
- Framework edit bar disappearing [\#519](https://github.com/cassproject/cass-editor/issues/519)

**Closed issues:**

- Order of concepts in a concept scheme vary from user to user and time period [\#527](https://github.com/cassproject/cass-editor/issues/527)
- Concept preferred label is showing autocomplete error on change [\#526](https://github.com/cassproject/cass-editor/issues/526)
- Scales category not shown in competency alignment select. [\#516](https://github.com/cassproject/cass-editor/issues/516)
- Import for SKOS kicks the concepts out of order. [\#507](https://github.com/cassproject/cass-editor/issues/507)

## [1.1.0](https://github.com/cassproject/cass-editor/tree/1.1.0) (2019-03-15)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.0.10...1.1.0)

**Implemented enhancements:**

- When adding competencies from another framework, private flag shows up. [\#501](https://github.com/cassproject/cass-editor/issues/501)

**Fixed bugs:**

- Resource is not available encountered while searching for a concept scheme from a competency [\#512](https://github.com/cassproject/cass-editor/issues/512)
- Top level concept drag and drop not changing order in hasTopConcept list [\#511](https://github.com/cassproject/cass-editor/issues/511)
- When adding competencies from another framework, private flag shows up. [\#501](https://github.com/cassproject/cass-editor/issues/501)

**Closed issues:**

- Alignment fetching mixed-content issue prevents remove "X" from showing up. [\#517](https://github.com/cassproject/cass-editor/issues/517)

## [1.0.10](https://github.com/cassproject/cass-editor/tree/1.0.10) (2019-03-08)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.0.9...1.0.10)

**Implemented enhancements:**

- Competencies sent to parent window via postMessage \(via "add" button\) sometimes use expanded language maps [\#497](https://github.com/cassproject/cass-editor/issues/497)
- Editable frameworks \(or public frameworks\) should be indicated by an "Editable" tag or a "Public" tag in the search. [\#483](https://github.com/cassproject/cass-editor/issues/483)
- Move anywhere button/mode for tree [\#193](https://github.com/cassproject/cass-editor/issues/193)

**Fixed bugs:**

- Import and Production editor doesn't allow entry of registered \(®\) symbol [\#505](https://github.com/cassproject/cass-editor/issues/505)
- Competency multiple comments have disappeared [\#461](https://github.com/cassproject/cass-editor/issues/461)
- Rare occurrence of the alignment add button disappearing  [\#339](https://github.com/cassproject/cass-editor/issues/339)

**Closed issues:**

- Langstrings when initially created take on an index instead of a language. [\#493](https://github.com/cassproject/cass-editor/issues/493)
- CE Test Server displays multiple framework titles poorly on the bottom footer [\#345](https://github.com/cassproject/cass-editor/issues/345)
- Keyboard controls need work [\#297](https://github.com/cassproject/cass-editor/issues/297)
- UPDATED: ceasn:rights was defined as a single absolute url. It is now defined as a language string [\#227](https://github.com/cassproject/cass-editor/issues/227)
- Add relevant at-a-glance properties to framework/competencies on left side without making tree unreadable. [\#132](https://github.com/cassproject/cass-editor/issues/132)

**Merged pull requests:**

- JSON-LD Concept Scheme Import [\#510](https://github.com/cassproject/cass-editor/pull/510) ([woodkri](https://github.com/woodkri))

## [1.0.9](https://github.com/cassproject/cass-editor/tree/1.0.9) (2019-03-01)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.0.8...1.0.9)

**Fixed bugs:**

- Competencies imported into CaSS cannot be viewed by Credential Engine team member [\#428](https://github.com/cassproject/cass-editor/issues/428)

**Merged pull requests:**

- Private frameworks [\#500](https://github.com/cassproject/cass-editor/pull/500) ([woodkri](https://github.com/woodkri))

## [1.0.8](https://github.com/cassproject/cass-editor/tree/1.0.8) (2019-02-21)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.0.7...1.0.8)

## [1.0.7](https://github.com/cassproject/cass-editor/tree/1.0.7) (2019-02-15)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.0.6...1.0.7)

## [1.0.6](https://github.com/cassproject/cass-editor/tree/1.0.6) (2019-02-15)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.0.5...1.0.6)

**Implemented enhancements:**

- Attempt to resolve URIs in properties and fetch labels/turn things into href.  [\#452](https://github.com/cassproject/cass-editor/issues/452)
- Enable CTDL-ASN export for a single competency. [\#449](https://github.com/cassproject/cass-editor/issues/449)

**Fixed bugs:**

- Tutorial Related Issues [\#491](https://github.com/cassproject/cass-editor/issues/491)
- Imported competencies appear out of order in the editor [\#479](https://github.com/cassproject/cass-editor/issues/479)
- Handling of special characters may be breaking the search [\#470](https://github.com/cassproject/cass-editor/issues/470)
- Upload of DQP and test of URI swapping [\#333](https://github.com/cassproject/cass-editor/issues/333)
- iOS: export/view function is not responsive [\#206](https://github.com/cassproject/cass-editor/issues/206)
- iOS: Date valid from and until always appears invalid [\#202](https://github.com/cassproject/cass-editor/issues/202)

**Closed issues:**

- ASN import needs to import using canonical URLs. [\#496](https://github.com/cassproject/cass-editor/issues/496)
- One per language fields [\#495](https://github.com/cassproject/cass-editor/issues/495)
- Should use getDisplayString\(\) over direct array/"@value" [\#488](https://github.com/cassproject/cass-editor/issues/488)
- Increase transparency of concept scheme overlay to show context \(the framework that is being edited\). [\#478](https://github.com/cassproject/cass-editor/issues/478)
- iOS: Edit panel and list of competencies have separate scroll bars, but move simultaneously [\#210](https://github.com/cassproject/cass-editor/issues/210)

## [1.0.5](https://github.com/cassproject/cass-editor/tree/1.0.5) (2019-02-08)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.0.4...1.0.5)

**Implemented enhancements:**

- Yellow highlight over export drop down overlaps the buttons above it [\#492](https://github.com/cassproject/cass-editor/issues/492)
- Display error message for attempting to save additional entities with no language tag [\#458](https://github.com/cassproject/cass-editor/issues/458)
- From a postMessage, be able to set a field on the selected framework or selected competency and save it. [\#379](https://github.com/cassproject/cass-editor/issues/379)
- Enable the "Import Framework" screen to support multiple frameworks in a single upload [\#322](https://github.com/cassproject/cass-editor/issues/322)
- Create method that moves things to CER urls as soon as they touch the cass-editor. [\#313](https://github.com/cassproject/cass-editor/issues/313)
- Import from CASE \(with select/checking of frameworks\) [\#220](https://github.com/cassproject/cass-editor/issues/220)
- Allow alignment with URLs outside of the system. [\#195](https://github.com/cassproject/cass-editor/issues/195)

**Fixed bugs:**

- Competency count for new framework [\#490](https://github.com/cassproject/cass-editor/issues/490)
- Back key causes search, which takes kinda a long time, looks unresponsive.  [\#487](https://github.com/cassproject/cass-editor/issues/487)
- Langstring encoded ceasn:competencyCategory is not displayed correctly. [\#474](https://github.com/cassproject/cass-editor/issues/474)
- The guided tour prompt should be disabled for the CaSS viewer [\#442](https://github.com/cassproject/cass-editor/issues/442)
- Occasionally will receive 404 when using the CaSS viewer [\#434](https://github.com/cassproject/cass-editor/issues/434)
- Keyboard Up Down Arrows Selects Wrong Competency After Collapsed [\#400](https://github.com/cassproject/cass-editor/issues/400)

**Closed issues:**

- Change language display to tags rather than language: value [\#494](https://github.com/cassproject/cass-editor/issues/494)
- CTDL-ASN JSON-LD import error/failure [\#485](https://github.com/cassproject/cass-editor/issues/485)
- Possible to create a competency where only general, keys, and connections are visible in edit. [\#480](https://github.com/cassproject/cass-editor/issues/480)
- Add option for concept schemes to be filtered to only my schemes \(in concept selector\) [\#477](https://github.com/cassproject/cass-editor/issues/477)
- Add tooltips to Import Framework and Create Framework buttons [\#475](https://github.com/cassproject/cass-editor/issues/475)
- Exporting with language tags [\#443](https://github.com/cassproject/cass-editor/issues/443)
- Test v1.3.2 [\#419](https://github.com/cassproject/cass-editor/issues/419)
- Investigate dangling relation. [\#292](https://github.com/cassproject/cass-editor/issues/292)
- Conceive landing page for cass-editor. [\#245](https://github.com/cassproject/cass-editor/issues/245)
- Consider "button" like tags \(with info\) and if there is a way to make those informative and not confusing.. [\#243](https://github.com/cassproject/cass-editor/issues/243)
- Toolbar/Sidebar for framework modifications vs data editing. [\#241](https://github.com/cassproject/cass-editor/issues/241)

## [1.0.4](https://github.com/cassproject/cass-editor/tree/1.0.4) (2019-02-01)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/1.0.3...1.0.4)

**Closed issues:**

- Create and add another in a nested competency does not scroll to the competency on the left. [\#482](https://github.com/cassproject/cass-editor/issues/482)

## [1.0.3](https://github.com/cassproject/cass-editor/tree/1.0.3) (2019-01-31)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/0.4.26...1.0.3)

**Implemented enhancements:**

- Moving existing during editing of nodes in competency and concept editors [\#473](https://github.com/cassproject/cass-editor/issues/473)
- Ensure CTDL-ASN Import \(via post\) is operating as expected. [\#184](https://github.com/cassproject/cass-editor/issues/184)
- Search and Discovery of and by data not in CASS. [\#141](https://github.com/cassproject/cass-editor/issues/141)

**Fixed bugs:**

- Overlap issue when adding a connection [\#472](https://github.com/cassproject/cass-editor/issues/472)
- Keys header can get cutoff [\#471](https://github.com/cassproject/cass-editor/issues/471)
- Load no. links intermittently do not function [\#460](https://github.com/cassproject/cass-editor/issues/460)
- Publisher Name default language is "0" on ctitest [\#457](https://github.com/cassproject/cass-editor/issues/457)
- The Credential Engine ASN Export of a competency framework is missing coded notation and Competency Category [\#455](https://github.com/cassproject/cass-editor/issues/455)
- Assigning a graph-level URI to competency frameworks [\#436](https://github.com/cassproject/cass-editor/issues/436)

**Closed issues:**

- Hide Load number links on search page [\#476](https://github.com/cassproject/cass-editor/issues/476)
- Concepts linked under competencies only show concept name [\#469](https://github.com/cassproject/cass-editor/issues/469)
- CSS Inheritance from parent page [\#467](https://github.com/cassproject/cass-editor/issues/467)
- Keyboard controls for keywords [\#466](https://github.com/cassproject/cass-editor/issues/466)
- Keywords should prepopulate default language [\#465](https://github.com/cassproject/cass-editor/issues/465)
- Ceasn fields disappearing when adding a concept term [\#464](https://github.com/cassproject/cass-editor/issues/464)
- Text should break between words rather than mid-word [\#463](https://github.com/cassproject/cass-editor/issues/463)
- Resizing the description text box [\#462](https://github.com/cassproject/cass-editor/issues/462)
- Load number filters occasionally do not work [\#456](https://github.com/cassproject/cass-editor/issues/456)
- DateValidFrom and DateValidUntil in CTDL+ASN are date, not datetime. [\#217](https://github.com/cassproject/cass-editor/issues/217)
- Retrieve credential frameworks & concept schemes owned by a particular organization [\#115](https://github.com/cassproject/cass-editor/issues/115)
- Editor listing of frameworks lack a principle of order [\#57](https://github.com/cassproject/cass-editor/issues/57)

## [0.4.26](https://github.com/cassproject/cass-editor/tree/0.4.26) (2019-01-18)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/ce...0.4.26)

**Implemented enhancements:**

- Implement AKA commit to concept schemes and concepts  [\#349](https://github.com/cassproject/cass-editor/issues/349)
- I18N string editor. [\#56](https://github.com/cassproject/cass-editor/issues/56)

**Closed issues:**

- Export of a  [\#454](https://github.com/cassproject/cass-editor/issues/454)
- CSV Import with language tags [\#453](https://github.com/cassproject/cass-editor/issues/453)
- Editor should have option to delete items in a list of multiples [\#350](https://github.com/cassproject/cass-editor/issues/350)

**Merged pull requests:**

- Multiple language fields [\#440](https://github.com/cassproject/cass-editor/pull/440) ([woodkri](https://github.com/woodkri))

## [ce](https://github.com/cassproject/cass-editor/tree/ce) (2019-01-10)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/v1.3.5...ce)

## [v1.3.5](https://github.com/cassproject/cass-editor/tree/v1.3.5) (2019-01-10)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/v1.3.4...v1.3.5)

## [v1.3.4](https://github.com/cassproject/cass-editor/tree/v1.3.4) (2019-01-04)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/v1.3.3...v1.3.4)

**Implemented enhancements:**

- Position "+" at end of entry template and not below it [\#352](https://github.com/cassproject/cass-editor/issues/352)

**Fixed bugs:**

- Desires has no option to search for a relation [\#451](https://github.com/cassproject/cass-editor/issues/451)

## [v1.3.3](https://github.com/cassproject/cass-editor/tree/v1.3.3) (2018-12-20)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/v1.3.2...v1.3.3)

**Implemented enhancements:**

- Alignment usability for competencies  [\#399](https://github.com/cassproject/cass-editor/issues/399)
- Scroll paging [\#371](https://github.com/cassproject/cass-editor/issues/371)
- Enable the user to download a template CSV file for each of the allowed types on the "Import Framework" screen [\#321](https://github.com/cassproject/cass-editor/issues/321)
- Conceive method of highlighting competencies via url parameters. [\#311](https://github.com/cassproject/cass-editor/issues/311)
- Enable triggering the "add" button functionality from the parent window via postMessage [\#250](https://github.com/cassproject/cass-editor/issues/250)

**Fixed bugs:**

- Importing a competency tree creates multiple levels of relations. [\#450](https://github.com/cassproject/cass-editor/issues/450)
- In Language entry box should show the human-readable value from the autofill/select box after selection [\#447](https://github.com/cassproject/cass-editor/issues/447)
- CASE import with a lot of frameworks a\) doesn't retrieve them all, and b\) doesn't have a scroll bar. [\#445](https://github.com/cassproject/cass-editor/issues/445)
- Creator and publisher show as \[object Object\] in production display [\#418](https://github.com/cassproject/cass-editor/issues/418)
- Importing using opensalt url is getting stuck  [\#401](https://github.com/cassproject/cass-editor/issues/401)
- Resizing the browser window while loading frameworks positions the loading image incorrectly [\#317](https://github.com/cassproject/cass-editor/issues/317)
- Broadening competencies already broadened duplicates competencies [\#269](https://github.com/cassproject/cass-editor/issues/269)
- Competencies: Selecting an existing skill from the suggested list results in kick out of edit. [\#163](https://github.com/cassproject/cass-editor/issues/163)

**Closed issues:**

- Remove intro.min.js, find alternative. [\#448](https://github.com/cassproject/cass-editor/issues/448)
- Improve competency name autocomplete [\#446](https://github.com/cassproject/cass-editor/issues/446)
- Split bar is not working in view mode [\#444](https://github.com/cassproject/cass-editor/issues/444)
- Hide text regarding limited edit options when using the CaSS viewer [\#441](https://github.com/cassproject/cass-editor/issues/441)
- Concept schemes not loading - fetchFailure is not defined [\#438](https://github.com/cassproject/cass-editor/issues/438)
- Unknown properties in competency editor [\#435](https://github.com/cassproject/cass-editor/issues/435)
- Add CTDL-ASN mapping fields to CSV import. [\#161](https://github.com/cassproject/cass-editor/issues/161)

## [v1.3.2](https://github.com/cassproject/cass-editor/tree/v1.3.2) (2018-11-15)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/v1.3.1...v1.3.2)

**Implemented enhancements:**

- Competency hierarchy needs global expand/collapse icons [\#366](https://github.com/cassproject/cass-editor/issues/366)
- Means to retain last page of search results  [\#237](https://github.com/cassproject/cass-editor/issues/237)

**Fixed bugs:**

- Adding concept terms to concept schemes does not work [\#420](https://github.com/cassproject/cass-editor/issues/420)
- First competency of a new framework is invisible [\#402](https://github.com/cassproject/cass-editor/issues/402)
- Importing a framework sends user to an empty browser screen [\#190](https://github.com/cassproject/cass-editor/issues/190)

**Closed issues:**

- CSV Import Relation file remains selected for multiple imports [\#429](https://github.com/cassproject/cass-editor/issues/429)
- Listid for Competencies is under the incorrect heading  [\#421](https://github.com/cassproject/cass-editor/issues/421)
- Concept Scheme terms showing up in CE-ASN competencies. [\#407](https://github.com/cassproject/cass-editor/issues/407)
- Test v1.3.0 [\#393](https://github.com/cassproject/cass-editor/issues/393)
- CSV upload doesn't prepopulate IDs with http data if none exists. [\#275](https://github.com/cassproject/cass-editor/issues/275)

**Merged pull requests:**

- Retain number of frameworks selected [\#433](https://github.com/cassproject/cass-editor/pull/433) ([woodkri](https://github.com/woodkri))
- Add button demo should now work on github.io [\#432](https://github.com/cassproject/cass-editor/pull/432) ([woodkri](https://github.com/woodkri))
- Demo for highlighting competencies by postMessage [\#431](https://github.com/cassproject/cass-editor/pull/431) ([woodkri](https://github.com/woodkri))
- Relation file selection no longer carries over from one CSV import to the next [\#430](https://github.com/cassproject/cass-editor/pull/430) ([woodkri](https://github.com/woodkri))
- Notification displayed for longer when some objects fail to save with… [\#426](https://github.com/cassproject/cass-editor/pull/426) ([woodkri](https://github.com/woodkri))
- Alignment usability [\#425](https://github.com/cassproject/cass-editor/pull/425) ([woodkri](https://github.com/woodkri))
- Add concept terms to a CTDL-ASN framework [\#424](https://github.com/cassproject/cass-editor/pull/424) ([woodkri](https://github.com/woodkri))
- Creator name now appears instead of object Object [\#423](https://github.com/cassproject/cass-editor/pull/423) ([woodkri](https://github.com/woodkri))
- Fix for autocompleted competencies not showing up in tree [\#422](https://github.com/cassproject/cass-editor/pull/422) ([woodkri](https://github.com/woodkri))

## [v1.3.1](https://github.com/cassproject/cass-editor/tree/v1.3.1) (2018-10-30)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/v1.3.0...v1.3.1)

**Implemented enhancements:**

- Import tutorials usability [\#381](https://github.com/cassproject/cass-editor/issues/381)
- Find user friendly IETF language mapping [\#213](https://github.com/cassproject/cass-editor/issues/213)

**Fixed bugs:**

- Languages no longer showing up when saved [\#396](https://github.com/cassproject/cass-editor/issues/396)
- "None" Field [\#394](https://github.com/cassproject/cass-editor/issues/394)
- Competency hierarchy messed up post collapse add new [\#390](https://github.com/cassproject/cass-editor/issues/390)
- Firefox: possible to make competencies disappear and reappear [\#294](https://github.com/cassproject/cass-editor/issues/294)
- Concept Scheme Fields Appear CE-ASN Competency Edit [\#415](https://github.com/cassproject/cass-editor/pull/415) ([chinhseah](https://github.com/chinhseah))
- Competency Vertical Scrollbar Up Arrow [\#414](https://github.com/cassproject/cass-editor/pull/414) ([chinhseah](https://github.com/chinhseah))
- Competency List Vertical Scrollbar [\#413](https://github.com/cassproject/cass-editor/pull/413) ([chinhseah](https://github.com/chinhseah))
- Global Collapse Expand Buttons Fix [\#412](https://github.com/cassproject/cass-editor/pull/412) ([chinhseah](https://github.com/chinhseah))
- Import from Opensalt URL Canceled [\#411](https://github.com/cassproject/cass-editor/pull/411) ([chinhseah](https://github.com/chinhseah))
- Fix Typo [\#410](https://github.com/cassproject/cass-editor/pull/410) ([chinhseah](https://github.com/chinhseah))
- Competency Hierarchy Global Collapse Expand 2 [\#409](https://github.com/cassproject/cass-editor/pull/409) ([chinhseah](https://github.com/chinhseah))
- Keyboard Up or Down Competency Selection [\#403](https://github.com/cassproject/cass-editor/pull/403) ([chinhseah](https://github.com/chinhseah))

**Closed issues:**

- When should editor cluster headings in editor be present and open [\#361](https://github.com/cassproject/cass-editor/issues/361)

**Merged pull requests:**

- Concept fields appear for concepts but not competencies [\#417](https://github.com/cassproject/cass-editor/pull/417) ([woodkri](https://github.com/woodkri))
- Added bottom margin to collapse/expand all buttons [\#416](https://github.com/cassproject/cass-editor/pull/416) ([woodkri](https://github.com/woodkri))
- Competency Hierarchy Global Collapse Expand [\#408](https://github.com/cassproject/cass-editor/pull/408) ([chinhseah](https://github.com/chinhseah))
- Populated Ceasn Data Fields are now visible after the competency is saved [\#397](https://github.com/cassproject/cass-editor/pull/397) ([woodkri](https://github.com/woodkri))
- None field fix [\#395](https://github.com/cassproject/cass-editor/pull/395) ([woodkri](https://github.com/woodkri))

## [v1.3.0](https://github.com/cassproject/cass-editor/tree/v1.3.0) (2018-10-15)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/v1.2.0...v1.3.0)

**Implemented enhancements:**

- Primary entity of an json-ld @graph should be at the top of the code, not the bottom [\#362](https://github.com/cassproject/cass-editor/issues/362)
- Add category before listId as a tag in the framework list display. [\#272](https://github.com/cassproject/cass-editor/issues/272)
- Enable approvals/publishing buttons from competency framework search results screen [\#251](https://github.com/cassproject/cass-editor/issues/251)
- Need to get owning organization's identifier when a framework is selected [\#234](https://github.com/cassproject/cass-editor/issues/234)
- Add alignment component. [\#159](https://github.com/cassproject/cass-editor/issues/159)

**Fixed bugs:**

- Autocomplete dropdowns don't scroll with the page [\#384](https://github.com/cassproject/cass-editor/issues/384)
- Alignments for concepts do not work [\#348](https://github.com/cassproject/cass-editor/issues/348)
- Add a "back" button to the "Import Framework" screen [\#319](https://github.com/cassproject/cass-editor/issues/319)
- Export of publisher name and keywords is incorrect [\#310](https://github.com/cassproject/cass-editor/issues/310)
- Firefox: search for concept levels is blank [\#295](https://github.com/cassproject/cass-editor/issues/295)
- PublicationStatus shows up in the editor but not in the CTDLASN output [\#271](https://github.com/cassproject/cass-editor/issues/271)
- In dev environment, the search returns no results, and shows an empty page [\#255](https://github.com/cassproject/cass-editor/issues/255)
- Collapse Competency Hierarchy [\#392](https://github.com/cassproject/cass-editor/pull/392) ([chinhseah](https://github.com/chinhseah))
- Check Alignment Cached Not Null [\#386](https://github.com/cassproject/cass-editor/pull/386) ([chinhseah](https://github.com/chinhseah))
- Concept Drag and Drop issue fix [\#382](https://github.com/cassproject/cass-editor/pull/382) ([chinhseah](https://github.com/chinhseah))

**Closed issues:**

- Missing data in the JSON-LD competency framework export [\#363](https://github.com/cassproject/cass-editor/issues/363)
- Improve guidance of allowed file formats, schemas, and endpoints on "Import Framework" screen [\#320](https://github.com/cassproject/cass-editor/issues/320)
- Everything entered should be selected automatically while in select and edit mode [\#249](https://github.com/cassproject/cass-editor/issues/249)
- Some exported frameworks have incorrect types [\#247](https://github.com/cassproject/cass-editor/issues/247)
- ceasn:repositoryDate is exported as an array, where a string is expected [\#235](https://github.com/cassproject/cass-editor/issues/235)
- CTID returned to publisher doesn't match CTID in competency framework [\#221](https://github.com/cassproject/cass-editor/issues/221)
- Framework export requires framework node to be selected [\#188](https://github.com/cassproject/cass-editor/issues/188)
- Export of Concept keywords as language map is incorrect [\#165](https://github.com/cassproject/cass-editor/issues/165)
- Preload the user's understanding with more information about how to import in the import page. [\#160](https://github.com/cassproject/cass-editor/issues/160)

**Merged pull requests:**

- Demo for add button functionality in parent rather than iframe [\#391](https://github.com/cassproject/cass-editor/pull/391) ([woodkri](https://github.com/woodkri))
- Autocomplete multiple languages [\#389](https://github.com/cassproject/cass-editor/pull/389) ([woodkri](https://github.com/woodkri))
- Connections expand by default [\#388](https://github.com/cassproject/cass-editor/pull/388) ([woodkri](https://github.com/woodkri))
- Autocomplete dropdowns move with page [\#385](https://github.com/cassproject/cass-editor/pull/385) ([woodkri](https://github.com/woodkri))
- IETF mapping [\#383](https://github.com/cassproject/cass-editor/pull/383) ([woodkri](https://github.com/woodkri))
- \#163 Adding competency via autocomplete sidebar fix [\#380](https://github.com/cassproject/cass-editor/pull/380) ([woodkri](https://github.com/woodkri))

## [v1.2.0](https://github.com/cassproject/cass-editor/tree/v1.2.0) (2018-09-26)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/v1.1.1...v1.2.0)

**Implemented enhancements:**

- "X" button for cancelling a search should be moved slightly [\#359](https://github.com/cassproject/cass-editor/issues/359)
- Event for framework deletion [\#358](https://github.com/cassproject/cass-editor/issues/358)
- Warn if poor characters are detected in any fields. [\#176](https://github.com/cassproject/cass-editor/issues/176)

**Fixed bugs:**

- Editor not allowing editing of top-level competency [\#353](https://github.com/cassproject/cass-editor/issues/353)
- Framework Name is defined as a single value, but editor allows multiple, as well as export in as a list. [\#351](https://github.com/cassproject/cass-editor/issues/351)
- Production competency editor having problems editing files [\#338](https://github.com/cassproject/cass-editor/issues/338)
- Empty Framework Bug [\#327](https://github.com/cassproject/cass-editor/issues/327)
- Displays Concepts Broadens or Narrows [\#377](https://github.com/cassproject/cass-editor/pull/377) ([chinhseah](https://github.com/chinhseah))
- Back arrow size color [\#376](https://github.com/cassproject/cass-editor/pull/376) ([chinhseah](https://github.com/chinhseah))
- Concepts not display hasChild or IsChildOf [\#375](https://github.com/cassproject/cass-editor/pull/375) ([chinhseah](https://github.com/chinhseah))
- Remove concept in concept scheme fix [\#374](https://github.com/cassproject/cass-editor/pull/374) ([chinhseah](https://github.com/chinhseah))
- Concept deleted remains in concept scheme [\#369](https://github.com/cassproject/cass-editor/pull/369) ([chinhseah](https://github.com/chinhseah))
- Concept Alignments Fix 2 [\#368](https://github.com/cassproject/cass-editor/pull/368) ([chinhseah](https://github.com/chinhseah))
- Empty Framework displayed fix [\#367](https://github.com/cassproject/cass-editor/pull/367) ([chinhseah](https://github.com/chinhseah))

**Closed issues:**

- Can't add a concept term [\#373](https://github.com/cassproject/cass-editor/issues/373)
- W3C Vocab Status links on CTDL terms page not working [\#372](https://github.com/cassproject/cass-editor/issues/372)
- Auto-complete functionality needed on repetitive properties [\#365](https://github.com/cassproject/cass-editor/issues/365)
- Move listID on competencies from bottom of Context cluster to bottom of "General" cluster [\#364](https://github.com/cassproject/cass-editor/issues/364)
- Competency alignment search behavior [\#357](https://github.com/cassproject/cass-editor/issues/357)
- Friendlier "Keys" property group. [\#356](https://github.com/cassproject/cass-editor/issues/356)
- Date Copyrighted needs clarification [\#347](https://github.com/cassproject/cass-editor/issues/347)
- Blue chain link icon should have a tooltip [\#346](https://github.com/cassproject/cass-editor/issues/346)
- Make prerequisiteAlignment property a field that supports both direct entry of a URI or search. [\#325](https://github.com/cassproject/cass-editor/issues/325)
- CTDL-ASN export missing hasTopChild and isTopChildOf properties [\#318](https://github.com/cassproject/cass-editor/issues/318)
- Concept: deleted a concept but still appears in list on the left  [\#164](https://github.com/cassproject/cass-editor/issues/164)
- Expand the framework header to be more like a panel ~4-6 lines tall. [\#154](https://github.com/cassproject/cass-editor/issues/154)

## [v1.1.1](https://github.com/cassproject/cass-editor/tree/v1.1.1) (2018-07-25)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/v1.1.0...v1.1.1)

**Implemented enhancements:**

- Display additional data for "Creator" and "Publisher" on the framework view screen [\#323](https://github.com/cassproject/cass-editor/issues/323)

**Fixed bugs:**

- Empty Framework Bug Fix [\#344](https://github.com/cassproject/cass-editor/pull/344) ([chinhseah](https://github.com/chinhseah))

**Closed issues:**

- Make the + icon the defacto way of adding additional entities [\#335](https://github.com/cassproject/cass-editor/issues/335)

## [v1.1.0](https://github.com/cassproject/cass-editor/tree/v1.1.0) (2018-07-12)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/date/2018-07...v1.1.0)

**Implemented enhancements:**

- URI Error examples should mirror the tooltip examples [\#334](https://github.com/cassproject/cass-editor/issues/334)
- URI Errors examples should mirror the tooltips [\#336](https://github.com/cassproject/cass-editor/pull/336) ([chinhseah](https://github.com/chinhseah))

**Fixed bugs:**

- Notation field appearing as a data field in a competency [\#341](https://github.com/cassproject/cass-editor/issues/341)
- Change Note and History Note appear as data fields for a framework [\#340](https://github.com/cassproject/cass-editor/issues/340)
- Source publication status shows when there is data, but doesn't show data. [\#331](https://github.com/cassproject/cass-editor/issues/331)
- isChildOf detection throws exception. [\#328](https://github.com/cassproject/cass-editor/issues/328)
- Export of conceptKeyword is incorrect [\#314](https://github.com/cassproject/cass-editor/issues/314)
- A publisher name that includes a comma, gets split into multiple properties on export [\#309](https://github.com/cassproject/cass-editor/issues/309)
- Remove leading and trailing spaces from competency [\#303](https://github.com/cassproject/cass-editor/issues/303)
- A duplicated element \(narrows two competencies\) only has subcompetencies for one. [\#291](https://github.com/cassproject/cass-editor/issues/291)

**Closed issues:**

- Adding a concept term can lead to link/copy dialog window appearing [\#343](https://github.com/cassproject/cass-editor/issues/343)
- Framework title can overlap divider when multiple entities are added [\#342](https://github.com/cassproject/cass-editor/issues/342)
- Visually distinguish system identifiers \(URL, CTID\) from the rest of the data fields, and put on top. [\#326](https://github.com/cassproject/cass-editor/issues/326)
- Add Framework Search Result Tag if the name of the author can be retrieved. [\#315](https://github.com/cassproject/cass-editor/issues/315)
- Headings in view mode should match headings in edit mode. [\#312](https://github.com/cassproject/cass-editor/issues/312)
- Fields that support multiple comma-delimited items should state so in the tooltip. [\#204](https://github.com/cassproject/cass-editor/issues/204)

**Merged pull requests:**

- Chinhseah uri errors mirror tooltips [\#337](https://github.com/cassproject/cass-editor/pull/337) ([miledivovic](https://github.com/miledivovic))

## [date/2018-07](https://github.com/cassproject/cass-editor/tree/date/2018-07) (2018-06-29)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/date/2018-06...date/2018-07)

**Implemented enhancements:**

- Popout window persists through pages [\#308](https://github.com/cassproject/cass-editor/issues/308)

**Fixed bugs:**

- PublisherName field not being populated when a framework is created [\#324](https://github.com/cassproject/cass-editor/issues/324)
- Language has publisher name's "+" to add extra fields under the concept scheme editor [\#316](https://github.com/cassproject/cass-editor/issues/316)
- Adding concept terms in the concept scheme's data field is bugged [\#306](https://github.com/cassproject/cass-editor/issues/306)
- Editor automatically expands collapsed sections of a framework on save [\#304](https://github.com/cassproject/cass-editor/issues/304)
- Reproducible crash on concept editor [\#296](https://github.com/cassproject/cass-editor/issues/296)

**Closed issues:**

- On new \<anything\> - Select all text in the Name field. [\#330](https://github.com/cassproject/cass-editor/issues/330)
- When asked to link or copy, the popout window has no borders [\#307](https://github.com/cassproject/cass-editor/issues/307)
- Editor not saving top level competency or refreshing left side of editor \(summary\) [\#305](https://github.com/cassproject/cass-editor/issues/305)
- Need tooltips for child of and has child [\#302](https://github.com/cassproject/cass-editor/issues/302)
- Need tooltips for connections in the concept editor [\#301](https://github.com/cassproject/cass-editor/issues/301)
- On CE test site, magnifying glass is formatted incorrectly for searches that open the concept scheme editor [\#300](https://github.com/cassproject/cass-editor/issues/300)
- Incorrect spacing for Level field [\#299](https://github.com/cassproject/cass-editor/issues/299)
- Create ability to highlight competencies in a framework from the iframe parent. [\#290](https://github.com/cassproject/cass-editor/issues/290)
- Attempt to reorder competencies fails in Firefox [\#289](https://github.com/cassproject/cass-editor/issues/289)
- When saving a top level item, sometimes the left side scrolls to the bottom. [\#282](https://github.com/cassproject/cass-editor/issues/282)
- URLs that resolve and have a name should be an href with the name as the text of the href. [\#270](https://github.com/cassproject/cass-editor/issues/270)
- Creating a new competency closes edit options [\#260](https://github.com/cassproject/cass-editor/issues/260)
- Relation refresh causes some hidden fields to appear. [\#246](https://github.com/cassproject/cass-editor/issues/246)
- Switch draggable things from hand to cross-arrow, consider drag/anchors. [\#244](https://github.com/cassproject/cass-editor/issues/244)
- "tree" list overflows iframe boundaries [\#233](https://github.com/cassproject/cass-editor/issues/233)
- Split child/parent alignments from narrows/broadens alignments based on if the target is in the framework. [\#225](https://github.com/cassproject/cass-editor/issues/225)
- Add Another button on Edit Competencies [\#218](https://github.com/cassproject/cass-editor/issues/218)
- Make URI errors user friendly, and put URI examples in tooltips. [\#214](https://github.com/cassproject/cass-editor/issues/214)
- Test alignment selection with directory relocation [\#212](https://github.com/cassproject/cass-editor/issues/212)
- Visual: Things with a plus in front of them look distinct from things without a plus/minus. [\#186](https://github.com/cassproject/cass-editor/issues/186)
- When concurrently editing a framework, structure does not get re-established very well on the 'listening for changes' screen. [\#183](https://github.com/cassproject/cass-editor/issues/183)
- Make it more clear when someone is editing a framework, a competency, which one they are editing and when things are saved. [\#153](https://github.com/cassproject/cass-editor/issues/153)
- Verifying/correcting properties in competency framework editor [\#126](https://github.com/cassproject/cass-editor/issues/126)

**Merged pull requests:**

- Remove Leading Trailing Spaces [\#332](https://github.com/cassproject/cass-editor/pull/332) ([chinhseah](https://github.com/chinhseah))
- Tooltip URL examples revised [\#298](https://github.com/cassproject/cass-editor/pull/298) ([chinhseah](https://github.com/chinhseah))

## [date/2018-06](https://github.com/cassproject/cass-editor/tree/date/2018-06) (2018-05-31)
[Full Changelog](https://github.com/cassproject/cass-editor/compare/date/2018-05...date/2018-06)

**Implemented enhancements:**

- Add scope field to competency editing \(not ceasn\) [\#280](https://github.com/cassproject/cass-editor/issues/280)

**Fixed bugs:**

- Fields in the edit view accordion do not show up in the view accordion unless the edit accordion is expanded. [\#285](https://github.com/cassproject/cass-editor/issues/285)
- Concept scheme editor, "+" icon does not do anything [\#276](https://github.com/cassproject/cass-editor/issues/276)
- Need a way to return from competency search, alignment search, or concept editor [\#267](https://github.com/cassproject/cass-editor/issues/267)
- Can duplicate competencies by creating narrow alignments [\#266](https://github.com/cassproject/cass-editor/issues/266)
- Figure out what to do when the tour prompt appears when no frameworks are listed [\#265](https://github.com/cassproject/cass-editor/issues/265)
- Back button issues. [\#240](https://github.com/cassproject/cass-editor/issues/240)
- Pressing enter on the keywords input box opens the concept selector. [\#205](https://github.com/cassproject/cass-editor/issues/205)

**Closed issues:**

- Competencies should flash in green if a change was saved during edit [\#281](https://github.com/cassproject/cass-editor/issues/281)
- Make framework URL and competency URL more prominent in the data. [\#278](https://github.com/cassproject/cass-editor/issues/278)
- Should remove the guided tour from choosing concept terms [\#277](https://github.com/cassproject/cass-editor/issues/277)
- Changed field title for CEASN -- "Attribution" to "Derived From" [\#273](https://github.com/cassproject/cass-editor/issues/273)
- Possible to create alignments with competencies from other frameworks leading to some issues [\#268](https://github.com/cassproject/cass-editor/issues/268)
- Tooltips for new competency info icons when creating a new framework [\#264](https://github.com/cassproject/cass-editor/issues/264)
- Competency name field overlaps "competency text" [\#263](https://github.com/cassproject/cass-editor/issues/263)
- Need info icon tool tips for alignments [\#262](https://github.com/cassproject/cass-editor/issues/262)
- Tooltips when adding competencies to a new framework [\#261](https://github.com/cassproject/cass-editor/issues/261)
- Error message when canceling a new framework [\#259](https://github.com/cassproject/cass-editor/issues/259)
- Dropped out of edit when cancelling the cancellation of a new framework [\#258](https://github.com/cassproject/cass-editor/issues/258)
- While show=mine is active, it is possible to search for other frameworks that you do not own [\#257](https://github.com/cassproject/cass-editor/issues/257)
- Search to add competencies button still functional while browsing not owned frameworks [\#256](https://github.com/cassproject/cass-editor/issues/256)
- Make each section \(required, required if available, recommended, optional, etc\) a collapsible panel [\#253](https://github.com/cassproject/cass-editor/issues/253)
- Disable drag/drop in view mode. [\#236](https://github.com/cassproject/cass-editor/issues/236)
- Delete icon should be moved slightly [\#232](https://github.com/cassproject/cass-editor/issues/232)
- Possible to create, search or import even though the guided tour prompt pops up [\#231](https://github.com/cassproject/cass-editor/issues/231)
- iOS: Competencies can be cutoff by the mid bar [\#230](https://github.com/cassproject/cass-editor/issues/230)
- Clicking tab immediately after creating a new framework exits edit mode [\#229](https://github.com/cassproject/cass-editor/issues/229)
- Clarify publication status represents status of the source publication, not the CE publication. Also fix wording. [\#216](https://github.com/cassproject/cass-editor/issues/216)
- Rights not showing error message but showing orange. [\#215](https://github.com/cassproject/cass-editor/issues/215)
- iOS: In language auto populate is awkward [\#203](https://github.com/cassproject/cass-editor/issues/203)

**Merged pull requests:**

- Remove class viewMode [\#293](https://github.com/cassproject/cass-editor/pull/293) ([chinhseah](https://github.com/chinhseah))
- Tooltips state allow comma-delimited items [\#288](https://github.com/cassproject/cass-editor/pull/288) ([chinhseah](https://github.com/chinhseah))
- URI examples in tool tips [\#287](https://github.com/cassproject/cass-editor/pull/287) ([chinhseah](https://github.com/chinhseah))
- Added text for Alignment Tooltips [\#284](https://github.com/cassproject/cass-editor/pull/284) ([chinhseah](https://github.com/chinhseah))
- Default CS Title if no input yet [\#283](https://github.com/cassproject/cass-editor/pull/283) ([chinhseah](https://github.com/chinhseah))

## [date/2018-05](https://github.com/cassproject/cass-editor/tree/date/2018-05) (2018-04-26)
**Implemented enhancements:**

- Could use an extra notification when a user attempts to copy/link with no competencies/concepts selected [\#174](https://github.com/cassproject/cass-editor/issues/174)
- Method of viewing and selecting a single competency in a framework. [\#142](https://github.com/cassproject/cass-editor/issues/142)
- Identify acceptable file formats for import in the UI. [\#135](https://github.com/cassproject/cass-editor/issues/135)
- Competency name can often be a long statement, change to textarea. [\#133](https://github.com/cassproject/cass-editor/issues/133)
- Make edit section width draggable. [\#131](https://github.com/cassproject/cass-editor/issues/131)
- Bad character encodings [\#114](https://github.com/cassproject/cass-editor/issues/114)
- Need to be able to view how competencies and frameworks are being used in credentials, resources, etc. [\#108](https://github.com/cassproject/cass-editor/issues/108)
- Shrink animation around loading distracts and does not improve experience [\#97](https://github.com/cassproject/cass-editor/issues/97)
- Paginate search results. [\#86](https://github.com/cassproject/cass-editor/issues/86)
- Consider returning @id without the version... [\#80](https://github.com/cassproject/cass-editor/issues/80)
- Cluster CEASN fields into groups and ... [\#67](https://github.com/cassproject/cass-editor/issues/67)
- Reordering competencies. [\#65](https://github.com/cassproject/cass-editor/issues/65)

**Fixed bugs:**

- Scrolling down and clicking the "?" causes graphical errors [\#207](https://github.com/cassproject/cass-editor/issues/207)
- Currently unable to add concepts to a concept scheme [\#168](https://github.com/cassproject/cass-editor/issues/168)
- Competency incorrectly appearing in the edit panel for a new framework [\#167](https://github.com/cassproject/cass-editor/issues/167)
- Possible to delete a framework with the cancel button [\#162](https://github.com/cassproject/cass-editor/issues/162)
- Competency deletion popup doesn't disappear after clicking confirm [\#137](https://github.com/cassproject/cass-editor/issues/137)
- Search no longer finds frameworks with competencies with that name in it. [\#136](https://github.com/cassproject/cass-editor/issues/136)
- Dangling relation to a non-existent competency in editor. [\#99](https://github.com/cassproject/cass-editor/issues/99)
- If I drag A onto B then B onto A they both disappear. [\#39](https://github.com/cassproject/cass-editor/issues/39)

**Closed issues:**

- Members of the credential engine team need to be able to see \(search for\) all frameworks [\#238](https://github.com/cassproject/cass-editor/issues/238)
- Using keyboard only does not allow choosing of concept terms or adding existing competencies [\#228](https://github.com/cassproject/cass-editor/issues/228)
- ceasn:author is defined as list of strings but being export as list of language strings [\#226](https://github.com/cassproject/cass-editor/issues/226)
- Guided Tour text should read "close" instead of "skip" [\#224](https://github.com/cassproject/cass-editor/issues/224)
- Template URI properties don't appear to work [\#223](https://github.com/cassproject/cass-editor/issues/223)
- In production site, upon clicking a different framework, the system returns a selectedFrameworkCtid with the ce- duplicated. [\#222](https://github.com/cassproject/cass-editor/issues/222)
- iOS: scrolling on the master framework list could use improvement [\#211](https://github.com/cassproject/cass-editor/issues/211)
- iOS: Sometimes clicking the "+" sign doesn't do anything [\#209](https://github.com/cassproject/cass-editor/issues/209)
- iOS: Alignment buttons are cutoff [\#208](https://github.com/cassproject/cass-editor/issues/208)
- Update readme to show how to turn on ceasn data fields. [\#201](https://github.com/cassproject/cass-editor/issues/201)
- UI: Turn buttons into a Toolbar w/icons and tooltips. [\#199](https://github.com/cassproject/cass-editor/issues/199)
- UX: Move alignments to a tab or toggle option. [\#198](https://github.com/cassproject/cass-editor/issues/198)
- Frameworks: Missing description field [\#197](https://github.com/cassproject/cass-editor/issues/197)
- dateCopyrighted is being exported as an array [\#196](https://github.com/cassproject/cass-editor/issues/196)
- "items" is being highlighted while searching for a specific letter [\#194](https://github.com/cassproject/cass-editor/issues/194)
- Allow configuration option to prevent override save. [\#192](https://github.com/cassproject/cass-editor/issues/192)
- In view mode, the "?" button in formatted incorrectly [\#191](https://github.com/cassproject/cass-editor/issues/191)
- Export button shouldn't highlight in green [\#189](https://github.com/cassproject/cass-editor/issues/189)
- Visual: Hovering things makes them jitter. [\#187](https://github.com/cassproject/cass-editor/issues/187)
- Allow reordering of competencies. [\#185](https://github.com/cassproject/cass-editor/issues/185)
- Cursor should switch back to finger \(from grabby hand\) when hovering something clickable \(link, expand/contract\) [\#182](https://github.com/cassproject/cass-editor/issues/182)
- Ensure frameworks and competencies cannot be saved if error fields \(URI required\) are showing. [\#181](https://github.com/cassproject/cass-editor/issues/181)
- Sometimes \(always?\) when creating a new competency, edit mode is flashed on, then exited. [\#180](https://github.com/cassproject/cass-editor/issues/180)
- CTDL: Show CodedNotation and/or listID in the competency tree. [\#179](https://github.com/cassproject/cass-editor/issues/179)
- On return to a saved competency framework, get a message that created date is incorrect. [\#178](https://github.com/cassproject/cass-editor/issues/178)
- In view mode, don't talk about edit restrictions. [\#177](https://github.com/cassproject/cass-editor/issues/177)
- Any attempt to shift from edit-mode to view-mode should "Are you sure you want to discard changes?" [\#175](https://github.com/cassproject/cass-editor/issues/175)
- When nothing is selected in concept select screen, asks to link or copy. [\#173](https://github.com/cassproject/cass-editor/issues/173)
- Gray out edit button when looking to edit framework one doesn't own. [\#172](https://github.com/cassproject/cass-editor/issues/172)
- Revert download/view to drop-down list. \(not separate buttons\) [\#171](https://github.com/cassproject/cass-editor/issues/171)
- Closing the download bar in chrome causes edit panel overlap [\#170](https://github.com/cassproject/cass-editor/issues/170)
- Put sidebar view buttons in top-anchored bar \(similar to sidebar edit\) [\#169](https://github.com/cassproject/cass-editor/issues/169)
- Editor: Under Rights Holder, the URI Only note appears twice [\#166](https://github.com/cassproject/cass-editor/issues/166)
- Add indent/outdent buttons/keyboard controls. [\#158](https://github.com/cassproject/cass-editor/issues/158)
- Add drop zone dashes to competency names when drag starts. [\#157](https://github.com/cassproject/cass-editor/issues/157)
- Highlight things that change when save is hit. [\#156](https://github.com/cassproject/cass-editor/issues/156)
- Make create interface have the same fields as edit interface in CE mode. [\#152](https://github.com/cassproject/cass-editor/issues/152)
- Add tooltip icon to things that are tooltip hoverable. [\#151](https://github.com/cassproject/cass-editor/issues/151)
- Search/Concept selector should not take up the entire screen. [\#150](https://github.com/cassproject/cass-editor/issues/150)
- Make sure there's a postmessage event for when frameworks are entered or competencies are selected. [\#149](https://github.com/cassproject/cass-editor/issues/149)
- Make draggable detail panel look like it is draggable. [\#148](https://github.com/cassproject/cass-editor/issues/148)
- Separate buttons for create new, search for competencies. [\#147](https://github.com/cassproject/cass-editor/issues/147)
- Complexity Level, Identifier and other fields are missing from export. [\#145](https://github.com/cassproject/cass-editor/issues/145)
- Remove reference to registering frameworks. \(no UI for that atm\) [\#144](https://github.com/cassproject/cass-editor/issues/144)
- Skill Embodied is currently an identical concept term button [\#143](https://github.com/cassproject/cass-editor/issues/143)
- Performance/readability hit on large frameworks [\#140](https://github.com/cassproject/cass-editor/issues/140)
- Framework export label CEASN ---\> CTDLASN [\#139](https://github.com/cassproject/cass-editor/issues/139)
- Competency data and framework data are not passed in CTDLASN [\#138](https://github.com/cassproject/cass-editor/issues/138)
- Autosuggest / validate language tags. [\#134](https://github.com/cassproject/cass-editor/issues/134)
- Missing hover tooltips for ceasn data fields [\#130](https://github.com/cassproject/cass-editor/issues/130)
- Linking competencies does not return the user to the original framework [\#129](https://github.com/cassproject/cass-editor/issues/129)
- In view mode, ceasn datafields are not grayed out [\#128](https://github.com/cassproject/cass-editor/issues/128)
- Creating or selecting a concept term leads to a blank page [\#127](https://github.com/cassproject/cass-editor/issues/127)
- Diagnose CE iframe [\#125](https://github.com/cassproject/cass-editor/issues/125)
- CE Resources should be created with registry @ids even if they haven't been published. [\#124](https://github.com/cassproject/cass-editor/issues/124)
- Dress up link = true functionality/usability. [\#123](https://github.com/cassproject/cass-editor/issues/123)
- CSS does not appear to be getting retrieved correctly [\#122](https://github.com/cassproject/cass-editor/issues/122)
- Create method of querying the cass-editor for the framework and competencies within, in some format/schema. [\#121](https://github.com/cassproject/cass-editor/issues/121)
- Document what forms are being validated in the editor [\#120](https://github.com/cassproject/cass-editor/issues/120)
- Need framework objects to be returned with selected competencies [\#119](https://github.com/cassproject/cass-editor/issues/119)
- Some instances of URI collisions, timestamps needed  [\#118](https://github.com/cassproject/cass-editor/issues/118)
- Need to clear existing competencies from CE CASS Editor  [\#117](https://github.com/cassproject/cass-editor/issues/117)
- Use some of the schema.org fields we can autopopulate. [\#116](https://github.com/cassproject/cass-editor/issues/116)
- Generated minified JS needs to be in cass directory for relative path resolution. [\#113](https://github.com/cassproject/cass-editor/issues/113)
- Should be more forgiving of whether a trailing slash is added to the server. [\#112](https://github.com/cassproject/cass-editor/issues/112)
- Setting server to \<server\>/api/ in an iframe seems to cause issues? [\#111](https://github.com/cassproject/cass-editor/issues/111)
- Errors thrown when we don't understand postMessages. [\#110](https://github.com/cassproject/cass-editor/issues/110)
- Follow field ordering scheme for CTDL+ASN defined in spreadsheet. [\#109](https://github.com/cassproject/cass-editor/issues/109)
- Thoughts on style. [\#107](https://github.com/cassproject/cass-editor/issues/107)
- URI for creator et al should be clickable. [\#106](https://github.com/cassproject/cass-editor/issues/106)
- SKOS editor inserts non-existent child node [\#105](https://github.com/cassproject/cass-editor/issues/105)
- Provide option to pass out additional data from select for immediate showing of data. [\#103](https://github.com/cassproject/cass-editor/issues/103)
- Need to be able to pass additional prepopulating fields into iframe, so parent page can pass context in \(organization information, author, etc\) [\#102](https://github.com/cassproject/cass-editor/issues/102)
- Additional data in search results. [\#100](https://github.com/cassproject/cass-editor/issues/100)
- Providing CASS editor screen prompts to SKOS & ASN tabs in mapping spreadsheet [\#98](https://github.com/cassproject/cass-editor/issues/98)
- Tooltip visual error [\#96](https://github.com/cassproject/cass-editor/issues/96)
- Enforce URIs on type=uri input fields. [\#95](https://github.com/cassproject/cass-editor/issues/95)
- SKOS 0.3 Schema needs to use langstring. [\#94](https://github.com/cassproject/cass-editor/issues/94)
- Pressing enter during the tour should not invoke commands for opening frameworks or competencies. [\#93](https://github.com/cassproject/cass-editor/issues/93)
- Arrow keys should not progress the tour [\#92](https://github.com/cassproject/cass-editor/issues/92)
- Add ListId to concepts in concept editor. [\#91](https://github.com/cassproject/cass-editor/issues/91)
- Double clicking a competency should open the edit window [\#89](https://github.com/cassproject/cass-editor/issues/89)
- Clicking cancel after creating a new competency should delete the competency [\#88](https://github.com/cassproject/cass-editor/issues/88)
- There should be an easy way to return to default results after searching [\#87](https://github.com/cassproject/cass-editor/issues/87)
- Searching for a concept term while editing a concept scheme sends user to blank white page [\#84](https://github.com/cassproject/cass-editor/issues/84)
- Keyboard control concerns [\#83](https://github.com/cassproject/cass-editor/issues/83)
- Problem with things encoded in json as strings [\#82](https://github.com/cassproject/cass-editor/issues/82)
- Use full URIs for SKOS editor. [\#81](https://github.com/cassproject/cass-editor/issues/81)
- Go over concept data again. [\#79](https://github.com/cassproject/cass-editor/issues/79)
- broadens -\> narrower [\#78](https://github.com/cassproject/cass-editor/issues/78)
- In Concepts, PrefLabel is the key field, Definition is the description. [\#76](https://github.com/cassproject/cass-editor/issues/76)
- Keyboard controls cease to work after using "alt-left arrow" from searching for a concept term [\#75](https://github.com/cassproject/cass-editor/issues/75)
- Can edit concept schemes while browsing for concept terms. [\#74](https://github.com/cassproject/cass-editor/issues/74)
- Cannot delete concept terms or Education Level Types using keyboard only [\#73](https://github.com/cassproject/cass-editor/issues/73)
- Newly Created Concepts are Created Blank [\#72](https://github.com/cassproject/cass-editor/issues/72)
- Large numbers of changes timeout for various reasons. [\#71](https://github.com/cassproject/cass-editor/issues/71)
- 404 Error when attempting to search for competencies to add to new framework [\#70](https://github.com/cassproject/cass-editor/issues/70)
- iFrame in iFrame loses relative path. [\#69](https://github.com/cassproject/cass-editor/issues/69)
- Distinguish between selecting just competencies or competencies and relations. [\#68](https://github.com/cassproject/cass-editor/issues/68)
- Need single selector for concepts. [\#66](https://github.com/cassproject/cass-editor/issues/66)
- Help text / titles / bubbles [\#64](https://github.com/cassproject/cass-editor/issues/64)
- Pre-populate language tags in editor for ceasnDataTypes. [\#63](https://github.com/cassproject/cass-editor/issues/63)
- CE, disable/vanish levels and shared behavior. [\#62](https://github.com/cassproject/cass-editor/issues/62)
- CE: Place download/view above the fold. [\#61](https://github.com/cassproject/cass-editor/issues/61)
- Test: What happens when someone enters no name and/or no description [\#60](https://github.com/cassproject/cass-editor/issues/60)
- Select boxes are on a different line when only a competency description exists.  [\#59](https://github.com/cassproject/cass-editor/issues/59)
- No \(apparent\) means to return to frameworks browse [\#58](https://github.com/cassproject/cass-editor/issues/58)
- Deleting a framework should rerun the framework search when it comes back to that page. [\#55](https://github.com/cassproject/cass-editor/issues/55)
- When framework is created, framework should be selected and sidebar should be visible. [\#54](https://github.com/cassproject/cass-editor/issues/54)
- CEASN fields not updated properly after saving in edit panel [\#53](https://github.com/cassproject/cass-editor/issues/53)
- Error saving CE-ASN data fields on a framework [\#52](https://github.com/cassproject/cass-editor/issues/52)
- Remove empty properties from jsonld data [\#51](https://github.com/cassproject/cass-editor/issues/51)
- Defaulting to en-us and editor's behavior [\#50](https://github.com/cassproject/cass-editor/issues/50)
- Missing "weight" in json output [\#49](https://github.com/cassproject/cass-editor/issues/49)
- hasChild and IsChildOf point to incorrect competencies [\#48](https://github.com/cassproject/cass-editor/issues/48)
- Download/view version of Credential Engine ASN should be jsonld [\#47](https://github.com/cassproject/cass-editor/issues/47)
- Search for framework fails when certain characters are used in title [\#46](https://github.com/cassproject/cass-editor/issues/46)
- HTML markup appearing in some frameworks [\#45](https://github.com/cassproject/cass-editor/issues/45)
- Arrow keys do not drag the page [\#44](https://github.com/cassproject/cass-editor/issues/44)
- Text for import loading screen [\#43](https://github.com/cassproject/cass-editor/issues/43)
- Need keyboard shortcuts to drag/drop competencies or move around hierarchy. [\#42](https://github.com/cassproject/cass-editor/issues/42)
- Update keyboard shortcuts documentation with latest. [\#41](https://github.com/cassproject/cass-editor/issues/41)
- Create handbook. [\#40](https://github.com/cassproject/cass-editor/issues/40)
- Use BCSP framework as a test case. [\#38](https://github.com/cassproject/cass-editor/issues/38)
- CEASN description -\> comment [\#37](https://github.com/cassproject/cass-editor/issues/37)
- Some CEASN properties do not belong in the Framework [\#36](https://github.com/cassproject/cass-editor/issues/36)
- CEASN fields need to allow multiple entries. [\#35](https://github.com/cassproject/cass-editor/issues/35)
- Keywords need to comma separate into an array. [\#34](https://github.com/cassproject/cass-editor/issues/34)
- When a competency is added, it is not selected in the left panel. [\#33](https://github.com/cassproject/cass-editor/issues/33)
- Imports and Registrations. [\#32](https://github.com/cassproject/cass-editor/issues/32)
- When modification of two separate frameworks is underway, both frameworks' edits show up in the other. [\#31](https://github.com/cassproject/cass-editor/issues/31)
- On use of SKOS hasTopConcept [\#30](https://github.com/cassproject/cass-editor/issues/30)
- When adding a competency for the first time, change the name field to an autosuggest that replaces the just-added competency with an existing competency. [\#29](https://github.com/cassproject/cass-editor/issues/29)
- Add CE specific workflow for registering the framework in the Credential Registry. [\#28](https://github.com/cassproject/cass-editor/issues/28)
- Add method for downloading frameworks or referencing competencies in multiple formats/schemas. [\#27](https://github.com/cassproject/cass-editor/issues/27)
- Ability to duplicate a framework for my own editing purposes. [\#26](https://github.com/cassproject/cass-editor/issues/26)
- Add Framework button in the banner CE.html [\#25](https://github.com/cassproject/cass-editor/issues/25)
- IE compatibility [\#24](https://github.com/cassproject/cass-editor/issues/24)
- Headers should be visible for the non-obvious fields in sidebar view. [\#23](https://github.com/cassproject/cass-editor/issues/23)
- When iframe of editor is small enough, editor side panel \(with edit boxes\) should overflow-y. [\#22](https://github.com/cassproject/cass-editor/issues/22)
- Add concept schemes as a type of modifiable framework. [\#21](https://github.com/cassproject/cass-editor/issues/21)
- When link=true, need download options as well as direct links to the @id. [\#20](https://github.com/cassproject/cass-editor/issues/20)
- Feature: If in viewer mode, subsearch results should be highlighted. [\#19](https://github.com/cassproject/cass-editor/issues/19)
- Feature: Add ability to select items per cass-viewer. [\#18](https://github.com/cassproject/cass-editor/issues/18)
- Relations can be created where A narrows A [\#17](https://github.com/cassproject/cass-editor/issues/17)
- Frameworks refusing to load while searching to add competencies from another framework [\#16](https://github.com/cassproject/cass-editor/issues/16)
- Accessibility Issues with adding a competency from another framework [\#15](https://github.com/cassproject/cass-editor/issues/15)
- There should be a cancel button for adding competencies from another framework [\#14](https://github.com/cassproject/cass-editor/issues/14)
- When search results are added, ask if they want to copy or link. [\#13](https://github.com/cassproject/cass-editor/issues/13)
- Framework delete button does not do anything [\#12](https://github.com/cassproject/cass-editor/issues/12)
- Competencies should be able to be dragged to the framework to unlink [\#11](https://github.com/cassproject/cass-editor/issues/11)
- Dialog boxes for remove vs delete [\#10](https://github.com/cassproject/cass-editor/issues/10)
- Visual error after creating a new competency [\#9](https://github.com/cassproject/cass-editor/issues/9)
- Searching for a framework bug [\#8](https://github.com/cassproject/cass-editor/issues/8)
- Adding top level competencies from other frameworks is bugged [\#7](https://github.com/cassproject/cass-editor/issues/7)
- Cancel button on "Add a new Framework" screen [\#6](https://github.com/cassproject/cass-editor/issues/6)
- Support all CE-ASN data fields. [\#5](https://github.com/cassproject/cass-editor/issues/5)
- User's frameworks only. [\#4](https://github.com/cassproject/cass-editor/issues/4)
- Drop highlighting [\#3](https://github.com/cassproject/cass-editor/issues/3)
- Accessibility. [\#2](https://github.com/cassproject/cass-editor/issues/2)
- Highlight currently selected competency. [\#1](https://github.com/cassproject/cass-editor/issues/1)



\* *This Change Log was automatically generated by [github_changelog_generator](https://github.com/skywinder/Github-Changelog-Generator)*