function checkOpenSSH(config) {
  const findings = []

  for (const group of config.securityGroups) {
    for (const permission of group.ipPermissions) {
      const opensPort22 = permission.FromPort <= 22 && permission.ToPort >= 22
      const opensToWorld = permission.ipRanges.some(range => range.CidrIp === '0.0.0.0/0')

      
    
  


if(opensPort22 && opensToWorld){

    findings.push({
        severity: 'high',
        resource: group.GroupId,
        title: 'SSH is open to the whole internet',
        description: 'Anyone in the world can try to log in to your servers over SSH. Hackers use bots to scan the internet for servers with open SSH ports. If they find your server, they can try to guess your password and gain access to your server.',
        fix: 'In the security group, change the SSH (port 22) source from 0.0.0.0/0 to your IP address or VPN.'

})

}

    }

  }

  return findings
}

function checkPublicS3(config) {
    const findings = []
    for (const statement of config.Statement) {
    const isAllowed = statement.Effect === 'Allow' 
    const isPublic = statement.Principal === '*' 
        if (isAllowed && isPublic) {
            findings.push({
                severity: 'high',
                resource: statement.Resource,
                title: 'S3 bucket is public',
                description: 'Your S3 bucket is publicly accessible, which could lead to data exposure.',
                fix: 'In the bucket policy, replace the "*" principal with the specific AWS accounts or roles that need access, and turn on S3 Block Public Access for the bucket.'
            })
        }
    }
    return findings
}


const badIAM = {
    Version: '2012-10-17',
    Statement: [{ Sid: 'AllowEverything', Effect: 'Allow', Action: '*', Resource: '*' }]

}

 const safeIAM = {
    Version: '2012-10-17',
    Statement: [{ Effect: 'Allow',  Action: 's3:GetObject', Resource: 'arn:aws:s3:::my-bucket/*' }]

}

function checkAdminIAM(config) {
    const findings = []
    for (const statement of config.Statement) {
        const isAllowed = statement.Effect === 'Allow'
        const isAnyAction = statement.Action === '*'
         const isAnyResource = statement.Resource === '*'
        if (isAllowed && isAnyAction && isAnyResource) {
            findings.push({
                severity: 'critical',
                resource: statement.Sid || 'IAM policy statement',
                title: 'Policy gives full admin access to everything',
                description: 'Anyone with this policy can do anything in your AWS account, like deleting data or creating new users. If their login is stolen, the attacker gets everything too.',
                fix: 'List only the actions and resources this user or role actually needs, and remove the "*" wildcards.'
            })
        }
    }
    return findings

}
    
    function runRules(configType, config){
        if(configType === 'security-group'){
            return checkOpenSSH(config)
        } else if (configType === 's3'){
            return checkPublicS3(config)
        } else if (configType === 'iam'){
            return checkAdminIAM(config)
        } else {
            throw new Error('Unknown config type')
        }

    }





module.exports = { checkOpenSSH, checkPublicS3, checkAdminIAM, runRules }


