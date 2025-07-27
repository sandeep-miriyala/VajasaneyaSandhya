// src/lib/pages.ts
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { marked } from 'marked'

const contentDir = path.join(process.cwd(), 'src/content')

export function getAllPages() {
  const files = fs.readdirSync(contentDir)
  return files.map((file) => {
    const filePath = path.join(contentDir, file)
    const fileContent = fs.readFileSync(filePath, 'utf-8')
    const { data } = matter(fileContent)
    return {
      slug: file.replace(/\.md$/, ''),
      title: data.title,
    }
  })
}

export function getAllSlugs() {
  return getAllPages().map((p) => p.slug)
}

export async function getPage(slug: string) {
  const filePath = path.join(contentDir, `${slug}.md`)
  const fileContent = fs.readFileSync(filePath, 'utf-8')
  const { data, content } = matter(fileContent)
  return {
    title: data.title,
    slug,
    content: marked(content),
  }
}
