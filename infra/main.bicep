targetScope = 'resourceGroup'

@description('Short name used in every resource name, for example contoso-web.')
@minLength(3)
@maxLength(30)
param name string

@description('Region for the preview server.')
param location string = resourceGroup().location

@description('Region for Static Web Apps. Only a few regions are supported. Content is served globally.')
@allowed(['westus2', 'centralus', 'eastus2', 'westeurope', 'eastasia'])
param staticLocation string = 'westeurope'

@description('Use Standard for production if you need an SLA.')
@allowed(['Free', 'Standard'])
param staticSku string = 'Free'

@description('App Service plan size for the preview server.')
param previewSku string = 'B1'

@secure()
@description('Sanity API token with the Viewer role.')
param sanityReadToken string

resource site 'Microsoft.Web/staticSites@2023-12-01' = {
  name: '${name}-site'
  location: staticLocation
  sku: { name: staticSku, tier: staticSku }
  properties: {}
}

resource studio 'Microsoft.Web/staticSites@2023-12-01' = {
  name: '${name}-studio'
  location: staticLocation
  sku: { name: staticSku, tier: staticSku }
  properties: {}
}

resource plan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: '${name}-plan'
  location: location
  kind: 'linux'
  sku: { name: previewSku }
  properties: { reserved: true }
}

resource preview 'Microsoft.Web/sites@2023-12-01' = {
  name: '${name}-preview-${uniqueString(resourceGroup().id)}'
  location: location
  kind: 'app,linux'
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'NODE|24-lts'
      appCommandLine: 'node ./dist/server/entry.mjs'
      alwaysOn: true
      ftpsState: 'Disabled'
      minTlsVersion: '1.2'
      appSettings: [
        { name: 'HOST', value: '0.0.0.0' }
        { name: 'SCM_DO_BUILD_DURING_DEPLOYMENT', value: 'false' }
        { name: 'SANITY_API_READ_TOKEN', value: sanityReadToken }
      ]
    }
  }
}

output siteUrl string = 'https://${site.properties.defaultHostname}'
output studioUrl string = 'https://${studio.properties.defaultHostname}'
output previewUrl string = 'https://${preview.properties.defaultHostName}'
output previewAppName string = preview.name
