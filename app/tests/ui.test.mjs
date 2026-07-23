import { Builder, By } from 'selenium-webdriver';

const seleniumUrl = process.env.SELENIUM_URL || 'http://localhost:4444/wd/hub';
const appUrl = process.env.APP_URL || 'http://localhost:3000';

(async function uiTest() {
  const driver = await new Builder().forBrowser('chrome').usingServer(seleniumUrl).build();
  try {
    await driver.get(appUrl);

    await driver.findElement(By.name('username')).sendKeys('testuser');
    await driver.findElement(By.name('password')).sendKeys('Xk9mQ2vRp7z');
    await driver.findElement(By.css('button')).click();

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const body = await driver.findElement(By.css('body')).getText();
    if (!body.includes('Welcome')) {
      throw new Error('UI test failed: Welcome page not reached');
    }
    console.log('UI test passed: reached Welcome page');
  } finally {
    await driver.quit();
  }
})();