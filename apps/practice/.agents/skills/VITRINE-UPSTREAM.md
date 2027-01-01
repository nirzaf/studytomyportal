# Vitrine skills

The five `vitrine-*` folders are copied unchanged from
[github.com/felixpy/vitrine](https://github.com/felixpy/vitrine) at commit
`76684e8aec1caa04d4728ceab590a2216abc0f15`, under the MIT licence in
`VITRINE-LICENSE`. Their `evals` folders were left out.

They are guidance for agents. The site does not import or run anything from
them. Their scripts drive a local Chrome over the DevTools protocol on
localhost, FFmpeg and Blender, and make no other network calls. Read a script
before you run it.

See `AGENTS.md` for when to use each one in this project.

To update them, copy the folders again from a newer upstream commit, review the
diff of every script, and change the commit above.
