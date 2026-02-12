import { test, expect } from '@playwright/test';
import tags from '../test-data/tags.json' // no need to put curly braces when importing json
import { request } from 'http';

// test.beforeEach(async ({ page }) => {
//   // lets create mock of the API response
//   // intercepted the API request and provide the custom response
//   // */** matches with any URL with path /api/tags
//   await page.route('*/**/api/tags', async route => {
//     await route.fulfill({
//       body: JSON.stringify(tags)
//     })
//   })

//   await page.goto("https://conduit.bondaracademy.com/")
// })

test('has title', async ({ page }) => {
  // this mock will work only for this test
  // intercept the API response and modify the response
  await page.route('*/**/api/articles*', async route => {
    const response = await route.fetch()
    const responseBody = await response.json()
    // taking first Article from response and modifying the title & description
    responseBody.articles[0].title = "new MOCK title"
    responseBody.articles[0].description = "this is MOCK desc"

    await route.fulfill({
      body: JSON.stringify(responseBody)
    })
  })
  await page.getByText('Global Feed').click()
  await expect(page.locator('.navbar-brand')).toHaveText("conduit");
  await expect(page.locator('app-article-list h1').first()).toContainText('new MOCK title')
  await expect(page.locator('app-article-list p').first()).toContainText('this is MOCK desc')
});

test('Delete article', async ({ page, request }) => {
  const response = await request.post('https://conduit-api.bondaracademy.com/api/users/login', {
    data: {
      user: { email: "Prathamesh@test.com", password: "test@123" }

    }
  })
  const responseBody = await response.json()
  const accessToken = responseBody.user.token
  console.log(responseBody.user.token)

  const articleResponse  = await request.post('https://conduit-api.bondaracademy.com/api/articles/', {
    data: {
      "article": { "title": "test article title 1", "description": "test desc 1", "body": "test article ", "tagList": [] }
    }, headers: {
      Authorization: `Token ${accessToken}`
    }
  })
  expect(articleResponse)
})