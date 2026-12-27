'use strict';
// Usage: node tests/migration-report.cjs /private/local-normalized-legacy.json
// Only writes aggregate counts to stdout; does not contact Firestore or export IDs.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const s=require('../storage.js');
const input=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const {state,report,provenance}=s.mapLegacy(input);
const ids=input.links.filter(x=>typeof x?.id==='string'&&x.id).map(x=>x.id);
const distinct=new Set(ids);assert(report.allIdsAccounted);
const mapped=provenance.filter(x=>distinct.has(x.legacyId)).map(x=>x.legacyId);
assert.equal(mapped.length,distinct.size);
assert.equal(new Set(mapped).size,distinct.size);
assert.deepEqual([...distinct].sort(),[...mapped].sort());
assert.deepEqual(state.legacy.links,input.links); // exact preservation, including unknown fields
assert.deepEqual(state.legacy.profile,input.profile??null);
assert.deepEqual(state.legacy.social,input.social??null);
assert.deepEqual(state.legacy.analytics,input.analytics??null);
const reasons={};for(const x of report.ambiguous)reasons[x.reason]=(reasons[x.reason]||0)+1;
const safeReport={
 inputCount:report.inputCount,distinctInputCount:report.distinctInputCount,mappedCount:report.mappedCount,
 driveCount:report.driveCount,shortcutCount:report.shortcutCount,reviewCount:report.reviewCount,
 albumCount:report.albumCount,folderCount:report.folderCount,publishedFolderCount:report.publishedFolderCount,
 draftAlbums:state.albums.filter(x=>x.status==='Draf').length,
 missingDateCount:report.missingDateCount,missingOrderCount:report.missingOrderCount,
 ambiguousCount:report.ambiguousCount,ambiguityReasons:reasons,
 duplicateInputIds:report.duplicateInputIds.length,duplicateUrlGroups:report.duplicateUrls.length,
 invalidInputs:report.inputErrors.length,allIdsAccounted:report.allIdsAccounted,
 profileAvailable:!!input.profile,socialAvailable:!!input.social,analyticsAvailable:!!state.analytics,
 analyticsPreservedExactly:state.analytics!==null?JSON.stringify(state.analytics)===JSON.stringify(input.analytics):input.analytics==null,
 linkClickKeys:state.analytics?.linkClicks?Object.keys(state.analytics.linkClicks).length:null,
 readOnly:true,productionWrites:0
};
console.log(JSON.stringify(safeReport,null,2));
