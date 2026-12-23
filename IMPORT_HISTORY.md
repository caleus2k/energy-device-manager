# Historical import

The four initial Git commits were reconstructed on 2026-12-22 from the
original locally delivered release archives, rather than recorded at the
time of development. They preserve the source snapshots and version
transitions. Commit dates are import dates; the archive-import identity is
a neutral technical attribution, not an actual human contributor account.
The project was initiated and tested by the repository maintainer; source
and project documentation were created with ChatGPT assistance. See
PROVENANCE.md for source and license information.

The only change to the imported snapshot contents is a privacy redaction in
the historical CHANGELOG.md: a personal first name is replaced with
"the project initiator". No executable code was altered. Original private
ZIP deliveries have not been modified. Tags prefixed archive- identify the
reconstructed snapshots and are not public GitHub releases.

| Original archive | SHA-256 | Reconstructed commit |
| --- | --- | --- |
| Energy_Device_Manager_0.1.0-alpha.zip | `efaed68ebd784b5d2612fc62aa9646601e3ca03408a7278dc84153ae8ec295a2` | `cf685ea5a135ffc13235c55f38a9b95d1fb39fe3` |
| Energy_Device_Manager_0.1.1-alpha.zip | `c4676cd1a5a4c96959011f906ac4ebff7a648364a81247b86ccef7fc94b48ead` | `5033f5f8eeb5c7a0ae398ef9bb88ecab75f255e5` |
| Energy_Device_Manager_0.2.0-alpha.zip | `69403b3164e83750cf38336c10d5fb76d6bc97c385141ae49577c6d759eb8e26` | `5935ae0b555f3d138d10840ba3ecaec314302e18` |
| Energy_Device_Manager_0.2.1-alpha.zip | `632a25244af759084eb6fd6276ba37f3ead53940209ea69520b6bb4b52fb7a6f` | `4ea4398eb718ac029e74808cc9aa9831551fa8c7` |

## Private history privacy migration (2026-12-23)

The maintainer retained the original repository as a separate private archive
and created a new private active repository with eight matching source trees
and commit messages. Only the two commits' private author/committer email
fields were replaced by the GitHub-provided noreply identity, and the
descendant commit ID changed as a result. The first five reconstructed
commits and archival tags were preserved in the checked local copy.
Verification of every Git object in that copy found no old personal email
address. The maintainer confirmed eight commits in the new private GitHub
repository and a successful CI run. The old archive and its original CI records
remain private. Any references to original CI commit IDs earlier in this
documentation refer to the private archive. Further profile, metadata and
artifact privacy review remains necessary.
