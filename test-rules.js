const { checkOpenSSH, checkPublicS3, checkAdminIAM, runRules } = require('./app/rules')

const badConfig = {
    securityGroups: [{
    GroupId: 'sg-0123abcd',
    
    ipPermissions: [{
        FromPort: 22,
        ToPort: 22,
        ipRanges: [{CidrIp: '0.0.0.0/0'}]


    
    
    
    }]

}]

}


const safeConfig = {
    securityGroups: [{
    GroupId: 'sg-safe1234',
    
    ipPermissions: [{
        FromPort: 22,
        ToPort: 22,
        ipRanges: [{CidrIp: '10.0.0.0/8'}]


    
    }]

}]

}

const badS3 = {
    Version: '2012-10-17',
    Statement: [{
        Effect: 'Allow',
        Principal: '*',
        Action: 's3:GetObject',
        Resource: 'arn:aws:s3:::my-bucket/*'
    }]
}

const safeS3 = {
    Version: '2012-10-17',
    Statement: [{
        Effect: 'Allow',
        Principal: {
            AWS: 'arn:aws:iam::123456789012:root'
        },
        Action: 's3:GetObject',
        Resource: 'arn:aws:s3:::my-bucket/*'
    }]
}

const badIAM = {
    Version: '2012-10-17',
    Statement: [{ Sid: 'AllowEverything', Effect: 'Allow', Action: '*', Resource: '*' }]

}

 const safeIAM = {
    Version: '2012-10-17',
    Statement: [{ Effect: 'Allow',  Action: 's3:GetObject', Resource: 'arn:aws:s3:::my-bucket/*' }]

}


const badIAMList = {
  Version: '2012-10-17',
  Statement: [{ Sid: 'ListAdmin', Effect: 'Allow', Action: ['*'], Resource: ['*'] }]
}

const safeIAMList = {
  Version: '2012-10-17',
  Statement: [{ Effect: 'Allow', Action: ['s3:GetObject', 's3:ListBucket'], Resource: ['arn:aws:s3:::my-bucket/*'] }]
}

const badS3Aws = {
  Version: '2012-10-17',
  Statement: [{ Effect: 'Allow', Principal: { AWS: '*' }, Action: 's3:GetObject', Resource: 'arn:aws:s3:::my-bucket/*' }]
}

const badS3List = {
  Version: '2012-10-17',
  Statement: [{ Effect: 'Allow', Principal: { AWS: ['*'] }, Action: ['s3:GetObject'], Resource: ['arn:aws:s3:::my-bucket', 'arn:aws:s3:::my-bucket/*'] }]
}

console.log(runRules('s3', badS3Aws))
console.log(runRules('s3', badS3List))

const badRDP = {
  SecurityGroups: [{
    GroupId: 'sg-rdp1234',
    IpPermissions: [{ FromPort: 3389, ToPort: 3389, IpRanges: [{ CidrIp: '0.0.0.0/0' }] }]
  }]
}

console.log(runRules('security-group', badRDP))
console.log(runRules('security-group', badConfig))

// console.log(runRules('iam', badIAMList))
// console.log(runRules('iam', safeIAMList))



// console.log(runRules('security-group', badConfig))
// console.log(runRules('security-group', safeConfig))
// console.log(runRules('s3', badS3))
// console.log(runRules('s3', safeS3))
// console.log(runRules('iam', badIAM))
// console.log(runRules('iam', safeIAM))

// console.log(runRules('iam', badIAMList))
// console.log(runRules('iam', safeIAMList))